import { memo, useEffect, useRef, useState } from 'react';
import { CARD_FILL, VIBRANIUM, cardSprite } from '../config/sprites.js';
import Piece from './Piece.jsx';
import SquareArt from './SquareArt.jsx';
import { COLOUR_NAMES } from '../lib/names.js';

// The turn list shows only the newest turns until you ask for all of them,
// so a long game doesn't redraw hundreds of rows.
const RECENT_TURNS = 20;

// The panel to the right of the board (on phones and tablets it opens over the
// game from the menu button, see GameScreen.jsx; `open` says when):
// whose turn it is, cards left, captured pieces and every turn so far.
// Online, `me` is your player number, marked "(you)".
export default memo(function GameTracker({
  phase,
  current,
  colors,
  movesLeft,
  cardsLeft,
  captures,
  log,
  result,
  me,
  open,
}) {
  const you = (player) => (me === player ? ' (you)' : '');
  const listRef = useRef(null);
  const lastTurn = log.at(-1);
  const [showAll, setShowAll] = useState(false);
  const hidden = showAll ? 0 : Math.max(0, log.length - RECENT_TURNS);

  // Keep the newest turn in view, also when the panel has just been opened.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length, lastTurn?.moves.length, lastTurn?.note, open]);

  let who = null;
  let now;
  if (phase === 'over') now = result.winner ? `Player ${result.winner}${you(result.winner)} wins!` : 'Draw';
  else {
    who = `Player ${current}${you(current)} (${COLOUR_NAMES[colors[current]]})`;
    now = phase === 'draw' ? ' – draw a card' : ` – ${movesLeft} move${movesLeft === 1 ? '' : 's'} left`;
  }

  return (
    <aside
      id="game-tracker"
      className="panel flex w-full flex-col gap-3 p-4 max-lg:max-h-full max-lg:max-w-md max-lg:overflow-y-auto max-lg:overscroll-contain lg:max-h-[calc(min(92vw,var(--board-size),max(280px,100dvh_-_22rem))+7rem)] lg:w-[var(--tracker-width)] lg:self-stretch"
    >
      <h2 className="title-gradient text-center text-lg font-black tracking-[0.12em] uppercase">Game Tracker</h2>

      <section className="panel-section px-3 py-2 text-sm">
        <p className={`font-semibold ${who ? '' : 'text-accent-soft'}`}>
          {who && <span className="text-accent-soft">{who}</span>}
          {now}
        </p>
        <p className="text-text-muted">
          Deck: {cardsLeft} card{cardsLeft === 1 ? '' : 's'} left
        </p>
      </section>

      <section className="panel-section px-3 py-2 text-sm">
        <p className="mb-1 font-semibold">Captured</p>
        {[1, 2].map((player) => (
          <div key={player} className="flex min-h-6 items-center gap-1">
            <span className="w-24 shrink-0 text-text-muted">
              P{player} ({COLOUR_NAMES[colors[player]]}){me === player && <span className="text-accent-soft"> ●</span>}
            </span>
            <span className="flex flex-wrap">
              {captures[player].length === 0 && <span className="text-text-muted">–</span>}
              {/* A light tile behind each one: the black pieces would vanish on the dark panel */}
              {captures[player].map((piece, i) => (
                <span key={i} className="relative mr-0.5 inline-block h-6 w-6">
                  <SquareArt name="light" className="rounded-sm" />
                  <Piece piece={piece} />
                </span>
              ))}
            </span>
          </div>
        ))}
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <div className="mb-1 flex items-baseline justify-between text-sm">
          <p className="font-semibold">Turns</p>
          {log.length > RECENT_TURNS && (
            <button
              type="button"
              className="text-xs font-semibold text-accent-soft underline-offset-2 hover:underline"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll ? `Show last ${RECENT_TURNS}` : `Show all ${log.length}`}
            </button>
          )}
        </div>
        <ol
          ref={listRef}
          className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1 text-sm [scrollbar-color:var(--color-accent)_transparent] [scrollbar-width:thin] max-lg:min-h-28"
        >
          {log.length === 0 && <li className="text-text-muted">No turns yet. Draw a card to start.</li>}
          {log.slice(hidden).map((turn, i) => (
            <TurnRow
              key={hidden + i}
              number={hidden + i + 1}
              card={turn.card}
              player={turn.player}
              color={turn.color}
              moves={turn.moves.join(', ')}
              note={turn.note}
            />
          ))}
        </ol>
      </section>
    </aside>
  );
});

// One turn in the list. Only redraws when that turn changes (a new move or note).
const TurnRow = memo(function TurnRow({ number, card, player, color, moves, note }) {
  return (
    <li className="panel-section flex items-start gap-2 px-2 py-1.5">
      <span className="w-5 shrink-0 text-right text-text-muted">{number}.</span>
      <MiniCard card={card} />
      <span className="min-w-0">
        <span className="font-semibold">
          P{player} ({COLOUR_NAMES[color]})
        </span>{' '}
        <span className="text-text-muted">drew {cardSprite(card).alt}</span>
        {moves && <span className="block font-mono text-text-accent">{moves}</span>}
        {note && <span className="block font-semibold text-accent-soft">{note}</span>}
      </span>
    </li>
  );
});

// A tiny version of the drawn card, for the turn list.
function MiniCard({ card }) {
  return (
    <span
      className="flex h-7 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-black text-white [text-shadow:0_1px_0_rgb(0_0_0/0.5)]"
      style={{ background: CARD_FILL[card.color], border: `2px solid ${VIBRANIUM.bright}` }}
    >
      {cardSprite(card).fallback}
    </span>
  );
}
