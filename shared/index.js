// Shared game rules, used by both the client and the server.
// Import from here: import { CardGame } from '@shared'
export {
  WHITE,
  BLACK,
  START_FEN,
  otherColor,
  otherPlayer,
  CARD_TYPES,
  CARD_COLORS,
  CLOCK_MS,
  DEFAULT_SERVER_PORT,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  EVENTS,
  CLOSE_REASONS,
} from './constants.js';
export { ChessEngine, fenWithTurn } from './chess/engine.js';
export { Deck, createCards, shuffle, CARDS_PER_COLOUR, MAX_REVERSES_PER_MATCH } from './cards/deck.js';
export { GAME_EVENTS, TURN_STATES } from './game/turnMachine.js';
export { CardGame } from './game/turnManager.js';
export { CHOICES, rpsWinner } from './game/rps.js';
