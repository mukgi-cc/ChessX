// Values used everywhere in the game rules (client and server).

export const WHITE = 'w';
export const BLACK = 'b';
export const otherColor = (color) => (color === WHITE ? BLACK : WHITE);
export const otherPlayer = (player) => (player === 1 ? 2 : 1); // players are 1 and 2

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// Chess clock: time each player has for the whole game (5 minutes).
export const CLOCK_MS = 5 * 60 * 1000;

// The card types in the deck. Number cards give that many chess moves.
export const CARD_TYPES = Object.freeze({
  ONE: '1',
  TWO: '2',
  THREE: '3',
  REVERSE: 'reverse', // board flips, players switch sides
  SKIP: 'skip', // the opponent's next turn is skipped
});

// Every card (except the back) comes in one of these colours.
// What colour does in the game is still an open question – see docs/game-rules.md.
export const CARD_COLORS = Object.freeze(['red', 'yellow', 'green', 'blue']);

// ---- online play ----------------------------------------------------------

// Port the game server (server/index.js) listens on unless PORT is set.
export const DEFAULT_SERVER_PORT = 3001;

// Room codes: short enough to read out loud, without letters that look
// alike (no 0/O, 1/I/L). 31 symbols ^ 6 = about 890 million codes.
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 6;

// Every Socket.io event, used by both the server and the website.
// Client → server events take an acknowledgement callback that gets
// { ok: true, ... } or { ok: false, error: 'message for the player' }.
export const EVENTS = Object.freeze({
  ROOM_CREATE: 'room:create', // → { code, player, token }
  ROOM_JOIN: 'room:join', // { code } → { code, player, token }
  ROOM_REJOIN: 'room:rejoin', // { code, token } after a reload or lost connection
  ROOM_LEAVE: 'room:leave',
  RPS_PICK: 'rps:pick', // { choice }
  GAME_DRAW: 'game:draw',
  GAME_MOVE: 'game:move', // { from, to, promotion? }
  GAME_RESIGN: 'game:resign',
  GAME_REMATCH: 'game:rematch',

  // Server → client
  ROOM_STATE: 'room:state', // this player's view of the room (sent after every change)
  ROOM_CLOSED: 'room:closed', // { reason } – the room is gone
  SERVER_RESTARTING: 'server:restarting',
});

// Why a room was closed (ROOM_CLOSED), so the website can say so.
export const CLOSE_REASONS = Object.freeze({
  OPPONENT_LEFT: 'opponent-left',
  EXPIRED: 'expired',
  SERVER_RESTARTING: 'server-restarting',
});
