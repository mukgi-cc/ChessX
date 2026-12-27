// ChessX chess engine.
//
// A thin wrapper around chess.js that adds what the Uno card layer needs:
// - any colour can be asked to move, whatever chess.js thinks the turn is
//   (cards can give a player several moves in a row, and Reverse swaps sides);
// - our own list of moves, which survives the turn being forced.
//
// chess.js does the hard parts: legal moves, castling, en passant,
// promotion, check, checkmate and stalemate.

import { Chess } from 'chess.js';
import { WHITE, BLACK, START_FEN, otherColor } from '../constants.js';

function assertColor(color) {
  if (color !== WHITE && color !== BLACK) {
    throw new Error(`Colour must be 'w' or 'b', got ${JSON.stringify(color)}`);
  }
}

// Rewrite a FEN so that `color` is the side to move.
// The en passant square only makes sense for the side that was due to move,
// so it is cleared when the turn changes hands.
export function fenWithTurn(fen, color) {
  assertColor(color);
  const parts = fen.trim().split(/\s+/);
  if (parts[1] === color) return fen;
  parts[1] = color;
  parts[3] = '-';
  return parts.join(' ');
}

export class ChessEngine {
  constructor(fen = START_FEN) {
    this._chess = new Chess();
    this._chess.load(fen); // throws on an invalid FEN
    this._history = []; // every move made, oldest first
  }

  // ---- reading the position ------------------------------------------

  fen() {
    return this._chess.fen();
  }

  // The side chess.js would move next (normal chess alternation).
  // The card layer may ignore this and pass its own colour to move().
  turn() {
    return this._chess.turn();
  }

  // 8x8 array, rank 8 first (row 0 = a8..h8), for rendering.
  // Each cell is null or { square, type, color }.
  board() {
    return this._chess.board();
  }

  get(square) {
    return this._chess.get(square) ?? null;
  }

  history() {
    return [...this._history];
  }

  // ---- moves ----------------------------------------------------------

  // Legal moves for `color` (defaults to the side to move).
  // Options: { color, square } – square limits it to one piece.
  // Returns verbose move objects: { from, to, piece, captured, promotion, san, flags, ... }.
  moves({ color = this.turn(), square } = {}) {
    return this._withTurn(color, (chess) => chess.moves({ verbose: true, ...(square ? { square } : {}) }));
  }

  // Make a move for `color` (defaults to the side to move).
  // `input` is SAN ('Nf3', 'e8=Q') or { from, to, promotion }.
  // Returns the move object, or null if the move is illegal.
  move(input, { color = this.turn() } = {}) {
    assertColor(color);
    const fenBefore = this.fen();
    const forced = fenWithTurn(fenBefore, color);
    if (forced !== fenBefore) this._chess.load(forced, { skipValidation: true });

    let result;
    try {
      result = this._chess.move(input);
    } catch {
      result = null;
    }

    if (!result) {
      if (forced !== fenBefore) this._chess.load(fenBefore, { skipValidation: true });
      return null;
    }

    this._history.push(result);
    return result;
  }

  // ---- state ----------------------------------------------------------

  // Is `color`'s king under attack right now?
  inCheck(color = this.turn()) {
    assertColor(color);
    const king = this.board()
      .flat()
      .find((p) => p && p.type === 'k' && p.color === color);
    return king ? this._chess.isAttacked(king.square, otherColor(color)) : false;
  }

  // The square of a king that's in check (either colour), or null.
  checkedKing() {
    const kings = this.board()
      .flat()
      .filter((p) => p?.type === 'k');
    return kings.find((king) => this.inCheck(king.color))?.square ?? null;
  }

  hasLegalMoves(color = this.turn()) {
    return this.moves({ color }).length > 0;
  }

  isCheckmate(color = this.turn()) {
    return this.inCheck(color) && !this.hasLegalMoves(color);
  }

  // ---- internals ------------------------------------------------------

  // Run `fn` with `color` as the side to move, then restore the position.
  _withTurn(color, fn) {
    assertColor(color);
    const fen = this.fen();
    const forced = fenWithTurn(fen, color);
    if (forced === fen) return fn(this._chess);
    this._chess.load(forced, { skipValidation: true });
    try {
      return fn(this._chess);
    } finally {
      this._chess.load(fen, { skipValidation: true });
    }
  }
}
