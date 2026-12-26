// One online match between Player 1 (who made the room) and Player 2.
//
// The server is in charge: this holds the only real game. Players only send
// what they want to do (a rock-paper-scissors pick, draw, a move); every
// request is checked here with the same rules as the website (shared/), and
// anything not allowed is refused with a message.
//
// Stages: 'rps' (who goes first) → 'game' → (rematch) → 'rps' → ...

import { CardGame, CHOICES, rpsWinner } from '../shared/index.js';

const SQUARE = /^[a-h][1-8]$/;
const PROMOTIONS = ['q', 'r', 'b', 'n'];

const ok = (extra = {}) => ({ ok: true, ...extra });
const fail = (error) => ({ ok: false, error });
const other = (player) => (player === 1 ? 2 : 1);

export class GameSession {
  constructor() {
    this.stage = 'rps';
    this.round = 1; // RPS round number, goes up after every reveal (ties too)
    this.picks = { 1: null, 2: null }; // hidden until both are in
    this.lastReveal = null; // { round, picks, winner } – the last finished round
    this.game = null; // CardGame once RPS has a winner
    this.rematch = { 1: false, 2: false };
  }

  // ---- rock-paper-scissors -------------------------------------------

  pick(player, choice) {
    if (this.stage !== 'rps') return fail('Rock-paper-scissors is already over.');
    if (!CHOICES.includes(choice)) return fail('Pick rock, paper or scissors.');
    if (this.picks[player]) return fail('You already picked.');

    this.picks[player] = choice;
    if (this.picks[1] && this.picks[2]) {
      const picks = { ...this.picks };
      const winner = rpsWinner(picks[1], picks[2]); // 0 = tie: play again
      this.lastReveal = { round: this.round, picks, winner };
      this.round += 1;
      this.picks = { 1: null, 2: null };
      if (winner) this._startGame(winner);
    }
    return ok();
  }

  // ---- the game ------------------------------------------------------

  draw(player) {
    const problem = this._notYourTurn(player);
    if (problem) return fail(problem);
    if (this.game.phase !== 'draw') return fail('Make your moves first.');
    this.game.draw();
    return ok();
  }

  move(player, input) {
    const problem = this._notYourTurn(player);
    if (problem) return fail(problem);
    if (this.game.phase !== 'move') return fail('Draw a card first.');

    const { from, to, promotion } = input ?? {};
    if (!SQUARE.test(from) || !SQUARE.test(to)) return fail('That is not a square on the board.');
    if (promotion !== undefined && !PROMOTIONS.includes(promotion)) return fail('Unknown promotion piece.');

    const result = this.game.move({ from, to, ...(promotion ? { promotion } : {}) });
    return result ? ok() : fail('Illegal move.');
  }

  resign(player, reason = 'resign') {
    if (this.stage !== 'game' || this.game.phase === 'over') return fail('There is no game to resign.');
    this.game.resign(player, reason);
    return ok();
  }

  // Both players have to ask; then it's back to rock-paper-scissors.
  requestRematch(player) {
    if (this.stage !== 'game' || this.game.phase !== 'over') return fail('The game is not over yet.');
    this.rematch[player] = true;
    if (this.rematch[1] && this.rematch[2]) {
      this.stage = 'rps';
      this.game = null;
      this.picks = { 1: null, 2: null };
      this.lastReveal = null;
      this.rematch = { 1: false, 2: false };
    }
    return ok();
  }

  // Ends the game if the player to move has run out of time.
  // Returns true if it just ended. rooms.js calls this when the time is up.
  checkTime() {
    return this.stage === 'game' && this.game.checkTime();
  }

  // Milliseconds until the current player's clock runs out, or null if no clock is running.
  get msUntilTimeout() {
    if (!this.inProgress) return null;
    return this.game.timeLeft(this.game.current);
  }

  get inProgress() {
    return this.stage === 'game' && this.game.phase !== 'over';
  }

  get finished() {
    return this.stage === 'game' && this.game.phase === 'over';
  }

  // ---- what each player is allowed to see ---------------------------

  // Never includes the opponent's hidden pick or the order of the deck.
  view(player) {
    return {
      stage: this.stage,
      rps: {
        round: this.round,
        myPick: this.picks[player],
        opponentPicked: Boolean(this.picks[other(player)]),
        last: this.lastReveal,
      },
      game: this.game ? gameView(this.game) : null,
      rematch: { ...this.rematch },
    };
  }

  // ---- internals ----------------------------------------------------

  _startGame(white) {
    this.game = new CardGame({ white });
    this.stage = 'game';
    this.rematch = { 1: false, 2: false };
  }

  _notYourTurn(player) {
    if (this.stage !== 'game') return 'The game has not started.';
    if (this.game.phase === 'over') return 'The game is over.';
    if (this.game.current !== player) return "It's not your turn.";
    return null;
  }
}

// Everything the screen needs to draw the game, as plain data.
function gameView(game) {
  const last = game.engine.history().at(-1);
  return {
    fen: game.engine.fen(),
    phase: game.phase,
    current: game.current,
    colors: { 1: game.colorOf(1), 2: game.colorOf(2) },
    card: game.card,
    movesLeft: game.movesLeft,
    cardsLeft: game.deck.remaining,
    result: game.result,
    lastEvent: game.lastEvent,
    action: game.action, // what just happened, for the sounds
    log: game.log,
    captures: game.captures,
    lastMove: last ? { from: last.from, to: last.to } : null,
    // Time left for each player right now, and whose clock is running. The
    // website counts the running one down until the next update.
    clock: {
      1: game.timeLeft(1),
      2: game.timeLeft(2),
      running: game.phase === 'over' ? null : game.current,
    },
  };
}
