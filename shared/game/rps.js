// Rock-paper-scissors, used to decide who goes first.

export const CHOICES = ['rock', 'paper', 'scissors'];

const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

// Returns 1 if a wins, 2 if b wins, 0 for a tie.
export function rpsWinner(a, b) {
  if (!CHOICES.includes(a) || !CHOICES.includes(b)) {
    throw new Error(`Choices must be one of ${CHOICES.join(', ')}`);
  }
  if (a === b) return 0;
  return BEATS[a] === b ? 1 : 2;
}
