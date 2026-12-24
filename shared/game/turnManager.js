// ChessX turns: draw a card, then do what it says.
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
import { CARD_TYPES, CLOCK_MS, WHITE, BLACK, otherColor } from '../constants.js';

const MOVES_FOR = { [CARD_TYPES.ONE]: 1, [CARD_TYPES.TWO]: 2, [CARD_TYPES.THREE]: 3 };

export class CardGame {
  // white: which player (1 or 2) starts as White and goes first.
  // clockMs: time per player. now: the clock source (tests can pass a fake one).
  constructor({ white = 1, random = Math.random, clockMs = CLOCK_MS, now = Date.now } = {}) {
    this.engine = new ChessEngine();
    this.deck = new Deck({ random });
    this.colors = { [white]: WHITE, [white === 1 ? 2 : 1]: BLACK }; // player → colour
    this.current = white; // player whose turn it is
    this.phase = 'draw'; // 'draw' | 'move' | 'over'
    this.card = null; // card drawn this turn (stays on show until the next draw)
    this.movesLeft = 0;
    this.result = null; // { reason: 'checkmate' | 'stalemate' | 'kings-only' | 'timeout' | 'resign' | 'abandoned', winner: 1 | 2 | null }
    this.lastEvent = null; // short text about what just happened, for the screen
    this.log = []; // [{ player, color, card, moves: [san], note }] – one entry per turn
    this.captures = { 1: [], 2: [] }; // pieces each player has taken: [{ type, color }]
    this._now = now;
    this.clock = { 1: clockMs, 2: clockMs }; // ms left, as of when the current turn's clock started
    this.clockStartedAt = now(); // when the current player's clock started running
  }

  // ---- reading the game ------------------------------------------------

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
    if (this.phase === 'over' || this.timeLeft(this.current) > 0) return false;
    const loser = this.current;
    const winner = loser === 1 ? 2 : 1;
    this.lastEvent = `Player ${loser} ran out of time.`;
    const last = this.log.at(-1);
    if (last) last.note = `Player ${loser} out of time`;
    this._finish('timeout', winner);
    return true;
  }

  // Legal moves the current player may make right now (none outside a move phase).
  moves(square) {
    if (this.phase !== 'move') return [];
    return this.engine
      .moves({ color: this.currentColor, ...(square ? { square } : {}) })
      .filter((m) => m.captured !== 'k'); // never capture a king
  }

  targets(square) {
    return [...new Set(this.moves(square).map((m) => m.to))];
  }

  // ---- actions ----------------------------------------------------------

  draw() {
    if (this.checkTime() || this.phase !== 'draw') return null;
    if (this.card) this.deck.discard(this.card);

    const card = this.deck.draw();
    this.card = card;
    this.log.push({ player: this.current, color: this.currentColor, card, moves: [], note: null });

    if (card.value === CARD_TYPES.REVERSE) {
      this.colors = { 1: otherColor(this.colors[1]), 2: otherColor(this.colors[2]) };
      this.lastEvent = 'Reverse! Players swapped sides.';
      this.log.at(-1).note = 'Swapped sides';
      this._endTurn();
    } else if (card.value === CARD_TYPES.SKIP) {
      // The opponent loses their turn, so the same player draws again.
      const other = this.current === 1 ? 2 : 1;
      this.lastEvent = `Skip! Player ${other} loses their turn. Player ${this.current} draws again.`;
      this.log.at(-1).note = `Player ${other} skipped`;
      this.phase = 'draw';
    } else {
      this.movesLeft = MOVES_FOR[card.value];
      this.lastEvent = null;
      this.phase = 'move';
      // Nothing to move? Then the turn is over.
      if (this.moves().length === 0) this._endTurn();
    }
    return card;
  }

  // Make one chess move for the current player. Returns the move, or null if not allowed.
  move(input) {
    if (this.checkTime() || this.phase !== 'move') return null;
    const legal = this.moves();
    const from = typeof input === 'string' ? null : input.from;
    const to = typeof input === 'string' ? null : input.to;
    if (from && !legal.some((m) => m.from === from && m.to === to)) return null;

    const color = this.currentColor;
    const result = this.engine.move(input, { color });
    if (!result) return null;

    this.log.at(-1).moves.push(result.san);
    if (result.captured) this.captures[this.current].push({ type: result.captured, color: otherColor(color) });
    this.movesLeft -= 1;
    const them = otherColor(color);

    if (this.engine.isCheckmate(them)) {
      this.log.at(-1).note = 'Checkmate!';
      this._finish('checkmate', this.current);
    } else if (this._onlyKingsLeft()) {
      this.lastEvent = 'Only the two kings are left. Draw!';
      this.log.at(-1).note = 'Draw – only kings left';
      this._finish('kings-only', null);
    } else if (this.engine.inCheck(them)) {
      this.lastEvent = `Check! Player ${this.current}'s turn ends.`;
      this.log.at(-1).note = 'Check – turn ended';
      this._endTurn();
    } else if (this.movesLeft <= 0 || this.moves().length === 0) {
      this._endTurn();
    }
    return result;
  }

  // The player gives up and the other player wins. Online play also uses this
  // when a player leaves and doesn't come back (reason 'abandoned').
  // Returns false if the game is already over.
  resign(player, reason = 'resign') {
    if (this.phase === 'over') return false;
    const winner = player === 1 ? 2 : 1;
    this.lastEvent = reason === 'resign' ? `Player ${player} resigned.` : `Player ${player} left the game.`;
    const last = this.log.at(-1);
    if (last) last.note = reason === 'resign' ? `Player ${player} resigned` : `Player ${player} left`;
    this._finish(reason, winner);
    return true;
  }

  // ---- internals -------------------------------------------------------

  _endTurn() {
    this.movesLeft = 0;
    this._stopClock();
    this.current = this.current === 1 ? 2 : 1;
    this.clockStartedAt = this._now(); // the next player's clock starts
    this.phase = 'draw';

    // Can the next player move at all? If not, the game is over.
    const color = this.currentColor;
    if (!this.engine.hasLegalMoves(color)) {
      const last = this.log.at(-1);
      if (this.engine.inCheck(color)) {
        if (last) last.note = 'Checkmate!';
        this._finish('checkmate', this.current === 1 ? 2 : 1);
      } else {
        if (last) last.note = 'Stalemate';
        this._finish('stalemate', null);
      }
    }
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
    if (this.phase !== 'over') this._stopClock();
    this.phase = 'over';
    this.movesLeft = 0;
    this.result = { reason, winner };
  }
}
