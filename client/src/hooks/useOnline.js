import { useSyncExternalStore } from 'react';
import { EVENTS, CLOSE_REASONS } from '@shared';
import { getSocket, request } from '../lib/socket.js';

// Online play state, shared by every screen: the room as the server last
// described it, the connection, and why the room closed (if it did).
//
// The server is in charge. This file only sends what the player wants to do
// and keeps the server's latest answer (EVENTS.ROOM_STATE). Screens read it
// with useOnline() and call the actions on `online`.
//
// Your seat (room code + secret token) is kept in sessionStorage, so a page
// reload or a dropped connection puts you back in your game.

const SESSION_KEY = 'chessx-online';

const CLOSED_TEXT = {
  [CLOSE_REASONS.OPPONENT_LEFT]: 'Your opponent left the room.',
  [CLOSE_REASONS.EXPIRED]: 'The room was closed because nobody was playing.',
  [CLOSE_REASONS.SERVER_RESTARTING]: 'The server was updated, so this game ended.',
};

let state = {
  connection: 'idle', // 'idle' | 'connecting' | 'online' | 'reconnecting'
  room: null, // your view of the room (see viewFor in server/rooms.js)
  closed: null, // message to show when the room is gone
  revealAt: 0, // when the last rock-paper-scissors reveal arrived
};
const listeners = new Set();

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getState = () => state;

export default function useOnline() {
  return useSyncExternalStore(subscribe, getState);
}

// ---- saved seat ------------------------------------------------------------

function loadSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
const saveSession = (session) => sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
const clearSession = () => sessionStorage.removeItem(SESSION_KEY);

// ---- connection ------------------------------------------------------------

let bound = false;
let hadConnection = false;

function connect() {
  const socket = getSocket();
  if (bound) return socket;
  bound = true;

  socket.on('connect', () => {
    set({ connection: 'online' });
    // Connection came back: take our seat again.
    if (hadConnection && loadSession()) rejoin();
    hadConnection = true;
  });
  socket.on('disconnect', () => set({ connection: 'reconnecting' }));
  socket.on('connect_error', () => set({ connection: 'reconnecting' }));

  socket.on(EVENTS.ROOM_STATE, (room) => {
    if (!entering && room.code !== loadSession()?.code) return; // a room we already left
    const lastRound = room.rps?.last?.round;
    const newReveal = lastRound && lastRound !== state.room?.rps?.last?.round;
    // The server sends the whole turn list once, then only the newest turn
    // (logFrom/logTail): put the full list back together here.
    if (room.game?.logTail) {
      const { logFrom, logTail, ...game } = room.game;
      const before = state.room?.game?.log ?? [];
      room = { ...room, game: { ...game, log: [...before.slice(0, logFrom), ...logTail] } };
    }
    // receivedAt: when this update arrived, so the running clock can count down from it.
    set({ room, receivedAt: Date.now(), ...(newReveal ? { revealAt: Date.now() } : {}) });
  });

  const closed = ({ reason }) => {
    clearSession();
    set({ room: null, closed: CLOSED_TEXT[reason] ?? 'The room was closed.' });
  };
  socket.on(EVENTS.ROOM_CLOSED, closed);
  socket.on(EVENTS.SERVER_RESTARTING, () => {
    if (loadSession()) closed({ reason: CLOSE_REASONS.SERVER_RESTARTING });
  });

  if (!socket.connected) set({ connection: 'connecting' });
  return socket;
}

// While create/join waits for its answer the code isn't saved yet, but the
// room's first ROOM_STATE can already arrive.
let entering = false;
let creating = null;

async function enterRoom(event, data) {
  connect();
  set({ closed: null });
  entering = true;
  const reply = await request(event, data);
  entering = false;
  if (reply.ok) saveSession({ code: reply.code, token: reply.token, player: reply.player });
  return reply;
}

async function rejoin() {
  const session = loadSession();
  if (!session) return { ok: false };
  connect();
  const reply = await request(EVENTS.ROOM_REJOIN, { code: session.code, token: session.token });
  if (!reply.ok) {
    clearSession();
    set({ room: null, closed: 'This invite link has expired.' });
  }
  return reply;
}

// ---- actions ---------------------------------------------------------------

export const online = {
  hasSession: () => Boolean(loadSession()),

  // Safe to call twice (React StrictMode runs effects twice): one room only.
  create() {
    if (state.room?.me === 1 && state.room.stage === 'waiting') return Promise.resolve({ ok: true });
    creating ??= enterRoom(EVENTS.ROOM_CREATE).finally(() => (creating = null));
    return creating;
  },
  join: (code) => enterRoom(EVENTS.ROOM_JOIN, { code }),
  rejoin,

  leave() {
    if (loadSession()) getSocket().emit(EVENTS.ROOM_LEAVE);
    clearSession();
    set({ room: null, closed: null });
  },

  pick: (choice) => request(EVENTS.RPS_PICK, { choice }),
  draw: () => request(EVENTS.GAME_DRAW),
  move: (move) => request(EVENTS.GAME_MOVE, move),
  resign: () => request(EVENTS.GAME_RESIGN),
  rematch: () => request(EVENTS.GAME_REMATCH),

  dismissClosed: () => set({ closed: null }),
};
