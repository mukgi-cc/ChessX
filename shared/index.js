// Shared game rules, used by both the client and the server.
// Import from here: import { CardGame } from '@shared'
export { WHITE, BLACK, START_FEN, otherColor, CARD_TYPES, CARD_COLORS } from './constants.js';
export { ChessEngine, fenWithTurn } from './chess/engine.js';
export { Deck, createCards, shuffle, CARDS_PER_COLOUR } from './cards/deck.js';
export { CardGame } from './game/turnManager.js';
export { CHOICES, rpsWinner } from './game/rps.js';
