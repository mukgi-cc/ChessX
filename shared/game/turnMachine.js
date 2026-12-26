// The turn flow of ChessX as a state machine: which states a game can be in,
// what can happen in each one, and where that can lead. This table is the
// only place that decides what is allowed; the rules for each step are in
// turnManager.js (CardGame).
//
// States
//   draw – the current player has to draw a card
//   move – the current player has chess moves left to make
//   over – the game has ended; nothing more can happen
//
// Anything that isn't listed for a state is refused.

export const TURN_STATES = Object.freeze({
  draw: {
    DRAW: ['move', 'draw', 'over'], // 1/2/3 → move, Skip/Reverse → draw, next player is mated or stuck → over
    TIMEOUT: ['over'],
    RESIGN: ['over'],
  },
  move: {
    MOVE: ['move', 'draw', 'over'], // moves left → move, turn ends → draw, mate/stalemate/only kings → over
    TIMEOUT: ['over'],
    RESIGN: ['over'],
  },
  over: {},
});

// What an accepted step reports, in order (CardGame.action.events). The
// website plays its sounds from these.
export const GAME_EVENTS = Object.freeze({
  DRAW: 'draw', // { player, card } – card is the card's value ('1', 'skip', ...)
  MOVE: 'move', // { player } – a normal chess move
  CAPTURE: 'capture', // { player } – a move that takes a piece (en passant too)
  CASTLE: 'castle', // { player }
  TURN: 'turn', // { player } – this player's turn starts (not after a Skip)
  OVER: 'over', // { reason, winner }
});

export class TurnMachine {
  constructor(state = 'draw') {
    this.state = state;
  }

  // Try `input` ('DRAW', 'MOVE', 'TIMEOUT', 'RESIGN'). If this state allows it,
  // `step()` does the work and returns the next state, or null to refuse
  // (an illegal chess move). Returns true if the step was accepted.
  send(input, step) {
    const targets = TURN_STATES[this.state][input];
    if (!targets) return false;
    const next = step();
    if (!next) return false;
    if (!targets.includes(next)) throw new Error(`${input} can't go from ${this.state} to ${next}`);
    this.state = next;
    return true;
  }
}
