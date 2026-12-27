import { COLOUR_NAMES, playerName } from '../lib/names.js';

const ENDINGS = {
  checkmate: 'Checkmate',
  resign: 'Resigned',
  abandoned: 'Opponent left',
  timeout: 'Out of time',
};

// The headline above the board: whose turn it is and what they should do,
// or how the game ended. Plain text normally, on red when in check, on light
// purple when the game is over. Its height never changes, so the board stays put.
// Online, `me` is your player number: you're "You", the other is "Opponent".
export default function StatusBar({ phase, current, colors, movesLeft, result, inCheck, me }) {
  const who = (player) => {
    const name = playerName(player, me);
    return `${name} (${COLOUR_NAMES[colors[player]]})`;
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

  // The check messages are longer, so they are a little smaller on phones.
  let style = 'text-[1.375rem]';
  if (inCheck && phase !== 'over') style = 'bg-danger-deep text-base min-[400px]:text-lg';
  if (phase === 'over') style = 'bg-board-light text-[1.375rem] text-ink';

  return (
    <div
      role="status"
      className={`flex min-h-9 items-center rounded-square px-3 text-center font-display leading-none font-bold sm:min-h-12 sm:text-[1.75rem] ${style}`}
    >
      <span>
        {name && <span className={inCheck ? '' : 'text-accent-soft'}>{name}</span>}
        {text}
      </span>
    </div>
  );
}
