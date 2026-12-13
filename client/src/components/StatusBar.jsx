const NAMES = { w: 'White', b: 'Black' };

const ENDINGS = {
  checkmate: 'Checkmate',
  resign: 'Resigned',
  abandoned: 'Opponent left',
  timeout: 'Out of time',
};

// The bar above the board: whose turn it is and what they should do,
// or how the game ended. Dark purple normally, red when in check, filled
// purple when the game is over.
// Online, `me` is your player number: you're "You", the other is "Opponent".
export default function StatusBar({ phase, current, colors, movesLeft, result, inCheck, me }) {
  const who = (player) => {
    const name = me ? (player === me ? 'You' : 'Opponent') : `Player ${player}`;
    return `${name} (${NAMES[colors[player]]})`;
  };
  const wins = (player) => (me && player === me ? `${who(player)} win!` : `${who(player)} wins!`);

  let name;
  let text;
  if (phase === 'over') {
    if (!result.winner) text = result.reason === 'kings-only' ? 'Only kings left – draw' : 'Stalemate – draw';
    else if (result.reason === 'abandoned' && me === result.winner) text = 'Your opponent left – you win!';
    else text = `${ENDINGS[result.reason] ?? 'Game over'} – ${wins(result.winner)}`;
  } else if (phase === 'draw') {
    name = who(current);
    text = me && current !== me ? ' – drawing a card…' : ` – draw a card${inCheck ? ' (you are in check!)' : ''}`;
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
