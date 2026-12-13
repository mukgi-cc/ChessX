// Game rooms: a room = a short code + two seats + one GameSession.
//
// Rooms live only in this server's memory (see docs/multiplayer-risks.md):
// a restart ends every game, so the safeguards below keep things tidy:
// - each seat has a secret token; rejoining after a reload needs it,
// - a player who drops gets GRACE_MS to come back before they forfeit,
// - abandoned and finished rooms are deleted by a sweep every minute,
// - room creation, failed joins and events per connection are rate-limited.

import { randomInt, randomUUID } from 'node:crypto';
import { EVENTS, CLOSE_REASONS, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../shared/index.js';
import { GameSession } from './gameSession.js';

const SECOND = 1000;
const MINUTE = 60 * SECOND;

export const LIMITS = {
  maxRooms: 50_000, // per server
  roomsPerIp: 3, // open rooms one address may own
  createsPerMinute: 5,
  createsPerHour: 30,
  failedJoinsPerMinute: 10,
  eventsPerSecond: 10, // per connection; more than this and it's cut off
  graceMs: 60 * SECOND, // time a dropped player has to come back
  unjoinedMs: 15 * MINUTE, // room nobody joined
  idleMs: 30 * MINUTE, // no moves at all
  bothGoneMs: 2 * MINUTE, // both players disconnected
  finishedMs: 5 * MINUTE, // game over and nobody asked for a rematch
  sweepMs: MINUTE,
};

const rooms = new Map(); // code → room

export const roomCount = () => rooms.size;

// ---- small helpers --------------------------------------------------------

function newCode() {
  for (;;) {
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
    if (!rooms.has(code)) return code;
  }
}

// Accept "ab c12", "ABC12 " etc.
const cleanCode = (code) =>
  String(code ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 20);

// Sliding-window counters per IP: hits('create:1.2.3.4', 60_000) → hits in the last minute.
const windows = new Map();
function countHits(key, windowMs) {
  const now = Date.now();
  const list = (windows.get(key) ?? []).filter((t) => now - t < windowMs);
  windows.set(key, list);
  return list.length;
}
function addHit(key) {
  const list = windows.get(key) ?? [];
  list.push(Date.now());
  windows.set(key, list);
}

const other = (player) => (player === 1 ? 2 : 1);
const fail = (error) => ({ ok: false, error });

// ---- rooms ----------------------------------------------------------------

function seat(socket) {
  return { token: randomUUID(), socketId: socket.id, connected: true, goneSince: null, graceTimer: null };
}

function viewFor(room, player) {
  const opponent = room.players[other(player)];
  return {
    code: room.code,
    me: player,
    opponent: { present: Boolean(opponent), connected: Boolean(opponent?.connected) },
    ...(room.session ? room.session.view(player) : { stage: 'waiting', rps: null, game: null, rematch: null }),
  };
}

export function createRoomHandlers(io) {
  // Send each player their own view of the room.
  function broadcast(room) {
    for (const player of [1, 2]) {
      const s = room.players[player];
      if (s?.connected) io.to(s.socketId).emit(EVENTS.ROOM_STATE, trimLog(room, s, viewFor(room, player)));
    }
    watchClock(room);
  }

  // The turn list only grows, so after a player has the whole list once we
  // send just the newest turn (it may have gained moves or a note) instead of
  // the full log with every update. The website adds it to the list it has
  // (useOnline.js). A new game, a rejoin or a new connection gets the whole list.
  function trimLog(room, seat, view) {
    const game = room.session?.game;
    if (!view.game || !game) return view;
    const full = view.game.log;
    const sentBefore = seat.logGame === game && seat.logSocket === seat.socketId ? seat.logLength : 0;
    const from = Math.max(0, Math.min(sentBefore, full.length) - 1);
    seat.logGame = game;
    seat.logSocket = seat.socketId;
    seat.logLength = full.length;
    if (from === 0) return view;
    const trimmed = { ...view.game, logFrom: from, logTail: full.slice(from) };
    delete trimmed.log;
    return { ...view, game: trimmed };
  }

  // The server keeps the time: when the running clock reaches zero, end the
  // game even if nobody does anything, and tell both players.
  function watchClock(room) {
    clearTimeout(room.clockTimer);
    room.clockTimer = null;
    const ms = room.session?.msUntilTimeout;
    if (ms == null) return;
    room.clockTimer = setTimeout(() => {
      if (rooms.get(room.code) !== room) return;
      if (room.session?.checkTime()) {
        room.lastActivity = Date.now();
        broadcast(room);
      } else {
        watchClock(room);
      }
    }, ms + 50);
  }

  function closeRoom(room, reason, { except } = {}) {
    clearTimeout(room.clockTimer);
    for (const player of [1, 2]) {
      const s = room.players[player];
      if (!s) continue;
      clearTimeout(s.graceTimer);
      if (s.connected && s.socketId !== except) io.to(s.socketId).emit(EVENTS.ROOM_CLOSED, { reason });
      const sock = io.sockets.sockets.get(s.socketId);
      if (sock && sock.data.code === room.code) {
        sock.leave(room.code);
        sock.data.code = null;
        sock.data.player = null;
      }
    }
    rooms.delete(room.code);
  }

  // The player didn't come back in time.
  function graceOver(room, player) {
    if (rooms.get(room.code) !== room) return;
    const s = room.players[player];
    if (!s || s.connected) return;
    s.graceTimer = null;
    if (room.session?.inProgress) {
      // They forfeit; the opponent sees the win and can still look at the board.
      room.session.resign(player, 'abandoned');
      room.lastActivity = Date.now();
      broadcast(room);
    } else if (!room.session?.finished) {
      // Waiting for an opponent or still in rock-paper-scissors: close the room.
      closeRoom(room, CLOSE_REASONS.OPPONENT_LEFT);
    }
  }

  // The socket's player leaves on purpose: the room closes and the opponent is told.
  function leave(socket) {
    const room = rooms.get(socket.data.code);
    if (room) closeRoom(room, CLOSE_REASONS.OPPONENT_LEFT, { except: socket.id });
  }

  function enter(socket, room, player) {
    socket.join(room.code);
    socket.data.code = room.code;
    socket.data.player = player;
  }

  // Run a game action for the socket's own seat (never a seat the client names).
  function act(socket, fn) {
    const room = rooms.get(socket.data.code);
    if (!room) return fail('You are not in a room.');
    if (!room.session) return fail('Waiting for an opponent.');
    const result = fn(room.session, socket.data.player);
    if (result.ok) {
      room.lastActivity = Date.now();
      broadcast(room);
    }
    return result;
  }

  // Clean up every minute (docs/multiplayer-risks.md, risk 2).
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const room of rooms.values()) {
      const [a, b] = [room.players[1], room.players[2]];
      const bothGone = (!a || !a.connected) && (!b || !b.connected);
      const goneFor = bothGone ? now - Math.max(a?.goneSince ?? 0, b?.goneSince ?? 0) : 0;
      if (
        (!b && now - room.createdAt > LIMITS.unjoinedMs) ||
        now - room.lastActivity > LIMITS.idleMs ||
        (bothGone && goneFor > LIMITS.bothGoneMs) ||
        (room.session?.finished && now - room.lastActivity > LIMITS.finishedMs)
      ) {
        closeRoom(room, CLOSE_REASONS.EXPIRED);
      }
    }
    // Forget old rate-limit entries.
    for (const [key, list] of windows) {
      if (!list.length || now - list.at(-1) > 60 * MINUTE) windows.delete(key);
    }
  }, LIMITS.sweepMs);
  sweep.unref();

  // ---- one connection -------------------------------------------------

  function onConnection(socket) {
    const ip = socket.data.ip;
    socket.data.code = null;
    socket.data.player = null;

    // Max N events per second per connection; flooders are disconnected.
    let windowStart = Date.now();
    let events = 0;
    socket.use((_packet, next) => {
      const now = Date.now();
      if (now - windowStart >= SECOND) {
        windowStart = now;
        events = 0;
      }
      if (++events > LIMITS.eventsPerSecond) {
        socket.disconnect(true);
        return;
      }
      next();
    });

    // Every handler: ignore a missing callback, never let a bad payload crash the server.
    const on = (event, handler) =>
      socket.on(event, (...args) => {
        const reply = typeof args.at(-1) === 'function' ? args.pop() : () => {};
        try {
          reply(handler(args[0]) ?? { ok: true });
        } catch (err) {
          console.error(`[${event}]`, err);
          reply(fail('Something went wrong on the server.'));
        }
      });

    on(EVENTS.ROOM_CREATE, () => {
      if (socket.data.code) leave(socket);
      if (rooms.size >= LIMITS.maxRooms) return fail('The server is full right now. Try again in a few minutes.');
      const owned = [...rooms.values()].filter((r) => r.ownerIp === ip).length;
      if (owned >= LIMITS.roomsPerIp) return fail('You already have too many open rooms.');
      if (
        countHits(`create:${ip}`, MINUTE) >= LIMITS.createsPerMinute ||
        countHits(`create:${ip}`, 60 * MINUTE) >= LIMITS.createsPerHour
      ) {
        return fail('Too many rooms made. Wait a minute and try again.');
      }
      addHit(`create:${ip}`);

      const now = Date.now();
      const room = {
        code: newCode(),
        ownerIp: ip,
        createdAt: now,
        lastActivity: now,
        players: { 1: seat(socket), 2: null },
        session: null,
        clockTimer: null, // ends the game when the running clock hits zero
      };
      rooms.set(room.code, room);
      enter(socket, room, 1);
      broadcast(room);
      return { ok: true, code: room.code, player: 1, token: room.players[1].token };
    });

    on(EVENTS.ROOM_JOIN, (data) => {
      if (countHits(`join-fail:${ip}`, MINUTE) >= LIMITS.failedJoinsPerMinute) {
        return fail('Too many wrong codes. Wait a minute and try again.');
      }
      const code = cleanCode(data?.code);
      const room = rooms.get(code);
      if (!room) {
        addHit(`join-fail:${ip}`);
        return fail(code ? `No room with the code ${code}. Check it and try again.` : 'Type the room code.');
      }
      if (room.players[1]?.socketId === socket.id) return fail("That's your own room. Send the code to a friend.");
      if (room.players[2]) return fail('That room is full.');

      if (socket.data.code) leave(socket);
      room.players[2] = seat(socket);
      room.session = new GameSession();
      room.lastActivity = Date.now();
      enter(socket, room, 2);
      broadcast(room);
      return { ok: true, code, player: 2, token: room.players[2].token };
    });

    // Coming back after a reload or a dropped connection.
    on(EVENTS.ROOM_REJOIN, (data) => {
      const room = rooms.get(cleanCode(data?.code));
      const player = room && [1, 2].find((p) => room.players[p] && room.players[p].token === data?.token);
      if (!player) return fail('This game has ended or the invite has expired.');

      const s = room.players[player];
      if (s.socketId !== socket.id) {
        // An older tab with the same seat is pushed out.
        const old = io.sockets.sockets.get(s.socketId);
        if (old) {
          old.data.code = null;
          old.data.player = null;
          old.leave(room.code);
        }
      }
      clearTimeout(s.graceTimer);
      Object.assign(s, { socketId: socket.id, connected: true, goneSince: null, graceTimer: null, logGame: null });
      enter(socket, room, player);
      broadcast(room);
      return { ok: true, code: room.code, player, token: s.token, stage: room.session?.stage ?? 'waiting' };
    });

    on(EVENTS.ROOM_LEAVE, () => {
      leave(socket);
      return { ok: true };
    });

    on(EVENTS.RPS_PICK, (data) => act(socket, (session, player) => session.pick(player, data?.choice)));
    on(EVENTS.GAME_DRAW, () => act(socket, (session, player) => session.draw(player)));
    on(EVENTS.GAME_MOVE, (data) => act(socket, (session, player) => session.move(player, data)));
    on(EVENTS.GAME_RESIGN, () => act(socket, (session, player) => session.resign(player)));
    on(EVENTS.GAME_REMATCH, () => act(socket, (session, player) => session.requestRematch(player)));

    socket.on('disconnect', () => {
      const room = rooms.get(socket.data.code);
      if (!room) return;
      const player = socket.data.player;
      const s = room.players[player];
      if (!s || s.socketId !== socket.id) return;
      s.connected = false;
      s.goneSince = Date.now();
      s.graceTimer = setTimeout(() => graceOver(room, player), LIMITS.graceMs);
      broadcast(room); // tells the opponent they dropped
    });
  }

  // Tell everyone before the server goes down (deploy / restart).
  function announceRestart() {
    io.emit(EVENTS.SERVER_RESTARTING, { reason: CLOSE_REASONS.SERVER_RESTARTING });
  }

  return { onConnection, announceRestart };
}
