const NAMES = { w: 'White', b: 'Black' };

// The bar above the board: whose turn it is and what they should do,
// or how the game ended. Dark purple normally, red when in check, filled
// purple when the game is over.
export default function StatusBar({ phase, current, colors, movesLeft, result, inCheck }) {
  const who = (player) => `Player ${player} (${NAMES[colors[player]]})`;

  let name;
  let text;
  if (phase === 'over') {
    text = result.winner ? `Checkmate – ${who(result.winner)} wins!` : 'Stalemate – draw';
  } else if (phase === 'draw') {
    name = who(current);
    text = ` – draw a card${inCheck ? ' (you are in check!)' : ''}`;
  } else {
    name = who(current);
    text = ` – ${movesLeft} move${movesLeft === 1 ? '' : 's'} left${inCheck ? ' – check!' : ''}`;
  }

  let style = 'border border-accent/50 bg-panel';
  if (inCheck && phase !== 'over') style = 'border border-danger bg-danger/15';
  if (phase === 'over') style = 'btn-primary font-bold text-white';

  return (
    <div
      role="status"
      className={`rounded-control px-4 py-2 text-center text-base font-semibold sm:px-5 sm:text-lg ${style}`}
    >
      {name && <span className={inCheck ? '' : 'text-accent-soft'}>{name}</span>}
      {text}
    </div>
  );
}
