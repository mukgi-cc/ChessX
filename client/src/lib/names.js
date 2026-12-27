// What players and colours are called on screen, in one place.

export const COLOUR_NAMES = { w: 'White', b: 'Black' };

// Online, `me` is your player number: you're "You", the other is "Opponent".
export function playerName(player, me) {
  if (!me) return `Player ${player}`;
  return player === me ? 'You' : 'Opponent';
}
