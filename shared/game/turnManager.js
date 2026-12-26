// ChessX turns: draw a card, then do what it says.
// The states (draw → move → … → over) are in turnMachine.js; this file has the rules.
// Rules (MVP – see docs/game-rules.md):
//   1, 2, 3  – the player makes that many chess moves in a row
//   Reverse  – players swap colours (the board flips), then the turn passes.
//              At most 3 per match (MAX_REVERSES_PER_MATCH in cards/deck.js)
//   Skip     – the opponent's next turn is skipped, so the player who drew it
//              draws again
//   A move that puts the other king in check ends the turn straight away,
//   so a king can never be captured.
//   The game ends on checkmate (the player who gave it wins), stalemate (draw)
//   or when only the two kings are left (draw).
//   Chess clock: each player has CLOCK_MS (5 minutes) for the whole game.
//   Only the current player's clock runs, through drawing and all their moves
//   (and on into a new turn after a Skip). A player whose clock runs out loses.
//   The time belongs to the player, not the colour: a Reverse never moves it.
//
// Pure game logic, no React and no network, so the server can run the
// very same rules later.

import { ChessEngine } from '../chess/engine.js';
import { Deck } from '../cards/deck.js';
import { GAME_EVENTS, TurnMachine } from './turnMachine.js';
import { CARD_TYPES, CLOCK_MS, WHITE, BLACK, otherColor } from '../constants.js';

const MOVES_FOR = { [CARD_TYPES.ONE]: 1, [CARD_TYPES.TWO]: 2, [CARD_TYPES.THREE]: 3 };

const other = (player) => (player === 1 ? 2 : 1);

// Which kind of move it was, from chess.js's own move flags:
// c = capture, e = en passant, k / q = castling on either side.
function moveEvent({ flags }) {
  if (/[ce]/.test(flags)) return GAME_EVENTS.CAPTURE;
  if (/[kq]/.test(flags)) return GAME_EVENTS.CASTLE;
  return GAME_EVENTS.MOVE;
}

export class CardGame {
  // white: which player (1 or 2) starts as White and goes first.
  // clockMs: time per player. now: the clock source (tests can pass a fake one).
  constructor({ white = 1, random = Math.random, clockMs = CLOCK_MS, now = Date.now } = {}) {
    this.engine = new ChessEngine();
    this.deck = new Deck({ random });
    this.colors = { [white]: WHITE, [other(white)]: BLACK }; // player → colour
    this.current = white; // player whose turn it is
    this._machine = new TurnMachine('draw');
    this.card = null; // card drawn this turn (stays on show until the next draw)
    this.movesLeft = 0;
    this.result = null; // { reason: 'checkmate' | 'stalemate' | 'kings-only' | 'timeout' | 'resign' | 'abandoned', winner: 1 | 2 | null }
    this.lastEvent = null; // short text about what just happened, for the screen
    // What the last accepted step did: { id, events } (see GAME_EVENTS). The id
    // goes up by one each time, so the screen can tell a new action from an old one.
    this.action = { id: 0, events: [] };
    this.log = []; // [{ player, color, card, moves: [san], note }] – one entry per turn
    this.captures = { 1: [], 2: [] }; // pieces each player has taken: [{ type, color }]
    this._now = now;
    this.clock = { 1: clockMs, 2: clockMs }; // ms left, as of when the current turn's clock started
    this.clockStartedAt = now(); // when the current player's clock started running
  }

  // ---- reading the game ------------------------------------------------

  // The state of the turn: 'draw' | 'move' | 'over'
  get phase() {
    return this._machine.state;
  }

  colorOf(player) {
    return this.colors[player];
  }

  playerOf(color) {
    return this.colors[1] === color ? 1 : 2;
  }

  get currentColor() {
    return this.colorOf(this.current);
  }

  // Milliseconds `player` has left right now. Only the current player's clock
  // is running, and no clock runs once the game is over.
  timeLeft(player, at = this._now()) {
    if (this.phase === 'over' || player !== this.current) return this.clock[player];
    return Math.max(0, this.clock[player] - (at - this.clockStartedAt));
  }

  // Ends the game if the current player's time has run out. Call it
  // regularly (the screen and the server do); draw() and move() call it too.
  // Returns true if the game ended on time.
  checkTime() {
    if (this.timeLeft(this.current) > 0) return false;
    return this._step('TIMEOUT', () => {
      const loser = this.current;
      this.lastEvent = `Player ${loser} ran out of time.`;
      this._note(`Player ${loser} out of time`);
      return this._finish('timeout', other(loser));
    });
  }

  // Legal moves the current player may make right now (none outside a move phase).
  moves(square) {
    return this.phase === 'move' ? this._legalMoves(square) : [];
  }

  targets(square) {
    return [...new Set(this.moves(square).map((m) => m.to))];
  }

  // ---- actions ----------------------------------------------------------

  // Each action goes through the state machine (turnMachine.js), which refuses
  // it if the game isn't in the right state.

  // Draw a card and do what it says. Returns the card, or null if not allowed.
  draw() {
    this.checkTime();
    return this._step('DRAW', () => this._drawCard()) ? this.card : null;
  }

  // Make one chess move for the current player. Returns the move, or null if not allowed.
  move(input) {
    this.checkTime();
    let result = null;
    this._step('MOVE', () => {
      result = this._makeMove(input);
      return result && this._afterMove(result);
    });
    return result;
  }

  // The player gives up and the other player wins. Online play also uses this
  // when a player leaves and doesn't come back (reason 'abandoned').
  // Returns false if the game is already over.
  resign(player, reason = 'resign') {
    return this._step('RESIGN', () => {
      this.lastEvent = reason === 'resign' ? `Player ${player} resigned.` : `Player ${player} left the game.`;
      this._note(reason === 'resign' ? `Player ${player} resigned` : `Player ${player} left`);
      return this._finish(reason, other(player));
    });
  }

  // ---- internals -------------------------------------------------------
  // The steps below return the state the game goes to next.

  // Send one input to the state machine. If it's accepted, publish what
  // happened as a new `action`.
  _step(input, step) {
    this._events = [];
    if (!this._machine.send(input, step)) return false;
    this.action = { id: this.action.id + 1, events: this._events };
    return true;
  }

  _emit(type, details) {
    this._events.push({ type, ...details });
  }

  // Add a note to the newest turn in the log.
  _note(text) {
    const last = this.log.at(-1);
    if (last) last.note = text;
  }

  _drawCard() {
    if (this.card) this.deck.discard(this.card);
    const card = this.deck.draw();
    const player = this.current;
    this.card = card;
    this.log.push({ player, color: this.currentColor, card, moves: [], note: null });
    this._emit(GAME_EVENTS.DRAW, { player, card: card.value });

    if (card.value === CARD_TYPES.REVERSE) {
      this.colors = { 1: otherColor(this.colors[1]), 2: otherColor(this.colors[2]) };
      this.lastEvent = 'Reverse! Players swapped sides.';
      this._note('Swapped sides');
      return this._endTurn();
    }
    if (card.value === CARD_TYPES.SKIP) {
      // The opponent loses their turn, so the same player draws again.
      this.lastEvent = `Skip! Player ${other(player)} loses their turn. Player ${player} draws again.`;
      this._note(`Player ${other(player)} skipped`);
      return 'draw';
    }
    this.movesLeft = MOVES_FOR[card.value];
    this.lastEvent = null;
    // Nothing to move? Then the turn is over.
    return this._legalMoves().length === 0 ? this._endTurn() : 'move';
  }

  // Play the move on the board. Returns null if it isn't legal.
  _makeMove(input) {
    const { from, to } = typeof input === 'string' ? {} : input;
    if (from && !this._legalMoves().some((m) => m.from === from && m.to === to)) return null;
    return this.engine.move(input, { color: this.currentColor });
  }

  _afterMove(result) {
    const player = this.current;
    const them = otherColor(this.currentColor);

    this.log.at(-1).moves.push(result.san);
    if (result.captured) this.captures[player].push({ type: result.captured, color: them });
    this.movesLeft -= 1;
    this._emit(moveEvent(result), { player });

    if (this.engine.isCheckmate(them)) {
      this._note('Checkmate!');
      return this._finish('checkmate', player);
    }
    if (this._onlyKingsLeft()) {
      this.lastEvent = 'Only the two kings are left. Draw!';
      this._note('Draw – only kings left');
      return this._finish('kings-only', null);
    }
    if (this.engine.inCheck(them)) {
      this.lastEvent = `Check! Player ${player}'s turn ends.`;
      this._note('Check – turn ended');
      return this._endTurn();
    }
    return this.movesLeft <= 0 || this._legalMoves().length === 0 ? this._endTurn() : 'move';
  }

  _endTurn() {
    this.movesLeft = 0;
    this._stopClock();
    this.current = other(this.current); // the next player's clock starts

    // Can the next player move at all? If not, the game is over.
    const color = this.currentColor;
    if (!this.engine.hasLegalMoves(color)) {
      if (this.engine.inCheck(color)) {
        this._note('Checkmate!');
        return this._finish('checkmate', other(this.current));
      }
      this._note('Stalemate');
      return this._finish('stalemate', null);
    }
    this._emit(GAME_EVENTS.TURN, { player: this.current });
    return 'draw';
  }

  // Legal chess moves for the current player, whatever state the game is in.
  _legalMoves(square) {
    return this.engine
      .moves({ color: this.currentColor, ...(square ? { square } : {}) })
      .filter((m) => m.captured !== 'k'); // never capture a king
  }

  // True when nothing but the two kings is left on the board.
  _onlyKingsLeft() {
    return this.engine
      .board()
      .flat()
      .every((p) => !p || p.type === 'k');
  }

  // Take the time used this turn off the current player's clock.
  _stopClock() {
    const now = this._now();
    this.clock[this.current] = this.timeLeft(this.current, now);
    this.clockStartedAt = now;
  }

  _finish(reason, winner) {
    this._stopClock();
    this.movesLeft = 0;
    this.result = { reason, winner };
    this._emit(GAME_EVENTS.OVER, { reason, winner });
    return 'over';
  }
}
