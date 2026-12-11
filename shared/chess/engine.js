// ChessX chess engine.
//
// A thin wrapper around chess.js that adds what the Uno card layer needs:
// - any colour can be asked to move, whatever chess.js thinks the turn is
//   (cards can give a player several moves in a row, and Reverse swaps sides);
// - our own history, so undo and threefold repetition still work after
//   the turn has been forced.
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

// The part of a FEN that identifies a position for repetition purposes:
// pieces, side to move, castling rights and en passant square.
const positionKey = (fen) => fen.split(' ').slice(0, 4).join(' ');

export class ChessEngine {
  constructor(fen = START_FEN) {
    this._chess = new Chess();
    this._chess.load(fen); // throws on an invalid FEN
    this._history = []; // { move, fenBefore, fenAfter }
    this._positions = new Map();
    this._countPosition();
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
    return this._history.map((h) => h.move);
  }

  // ---- moves ----------------------------------------------------------

  // Legal moves for `color` (defaults to the side to move).
  // Options: { color, square } – square limits it to one piece.
  // Returns verbose move objects: { from, to, piece, captured, promotion, san, flags, ... }.
  moves({ color = this.turn(), square } = {}) {
    return this._withTurn(color, (chess) => chess.moves({ verbose: true, ...(square ? { square } : {}) }));
  }

  // Squares a piece can move to, handy for highlighting in the UI.
  targets(square, color) {
    const piece = this.get(square);
    if (!piece) return [];
    return [...new Set(this.moves({ color: color ?? piece.color, square }).map((m) => m.to))];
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

    const fenAfter = this.fen();
    this._history.push({ move: result, fenBefore, fenAfter });
    this._countPosition();
    return result;
  }

  // Take back the last move. Returns the undone move, or null.
  undo() {
    const last = this._history.pop();
    if (!last) return null;
    const key = positionKey(last.fenAfter);
    const n = this._positions.get(key) - 1;
    if (n > 0) this._positions.set(key, n);
    else this._positions.delete(key);
    this._chess.load(last.fenBefore, { skipValidation: true });
    return last.move;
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

  hasLegalMoves(color = this.turn()) {
    return this.moves({ color }).length > 0;
  }

  isCheckmate(color = this.turn()) {
    return this.inCheck(color) && !this.hasLegalMoves(color);
  }

  isStalemate(color = this.turn()) {
    return !this.inCheck(color) && !this.hasLegalMoves(color);
  }

  isInsufficientMaterial() {
    return this._chess.isInsufficientMaterial();
  }

  isThreefoldRepetition() {
    return (this._positions.get(positionKey(this.fen())) ?? 0) >= 3;
  }

  isFiftyMoveDraw() {
    return Number(this.fen().split(' ')[4]) >= 100;
  }

  // Summary of the game from the point of view of `color` about to move.
  // { over, result: 'checkmate'|'stalemate'|'insufficient'|'threefold'|'fifty-move'|null,
  //   winner: 'w'|'b'|null, check }
  status(color = this.turn()) {
    const check = this.inCheck(color);
    const done = (result, winner = null) => ({ over: true, result, winner, check });
    if (this.isCheckmate(color)) return done('checkmate', otherColor(color));
    if (this.isStalemate(color)) return done('stalemate');
    if (this.isInsufficientMaterial()) return done('insufficient');
    if (this.isThreefoldRepetition()) return done('threefold');
    if (this.isFiftyMoveDraw()) return done('fifty-move');
    return { over: false, result: null, winner: null, check };
  }

  // ---- internals ------------------------------------------------------

  _countPosition() {
    const key = positionKey(this.fen());
    this._positions.set(key, (this._positions.get(key) ?? 0) + 1);
  }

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
