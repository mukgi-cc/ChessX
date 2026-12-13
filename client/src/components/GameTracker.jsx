import { useEffect, useRef } from 'react';
import { CARD_FILL, VIBRANIUM, cardSprite } from '../config/sprites.js';
import Piece from './Piece.jsx';

const NAMES = { w: 'White', b: 'Black' };

// The side panel to the right of the board (below it on phones):
// whose turn it is, cards left, captured pieces and every turn so far.
// Online, `me` is your player number, marked "(you)".
export default function GameTracker({ phase, current, colors, movesLeft, cardsLeft, captures, log, result, me }) {
  const you = (player) => (me === player ? ' (you)' : '');
  const listRef = useRef(null);
  const lastTurn = log.at(-1);

  // Keep the newest turn in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length, lastTurn?.moves.length, lastTurn?.note]);

  let who = null;
  let now;
  if (phase === 'over') now = result.winner ? `Player ${result.winner}${you(result.winner)} wins!` : 'Draw';
  else {
    who = `Player ${current}${you(current)} (${NAMES[colors[current]]})`;
    now = phase === 'draw' ? ' – draw a card' : ` – ${movesLeft} move${movesLeft === 1 ? '' : 's'} left`;
  }

  return (
    <aside className="panel flex w-full max-w-[min(92vw,var(--board-size))] flex-col gap-3 p-4 lg:max-h-[calc(min(92vw,var(--board-size),max(280px,100dvh_-_22rem))+7rem)] lg:w-[var(--tracker-width)] lg:self-stretch">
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
              P{player} ({NAMES[colors[player]]}){me === player && <span className="text-accent-soft"> ●</span>}
            </span>
            <span className="flex flex-wrap">
              {captures[player].length === 0 && <span className="text-text-muted">–</span>}
              {captures[player].map((piece, i) => (
                <span key={i} className="relative inline-block h-6 w-6">
                  <Piece piece={piece} />
                </span>
              ))}
            </span>
          </div>
        ))}
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <p className="mb-1 text-sm font-semibold">Turns</p>
        <ol
          ref={listRef}
          className="max-h-64 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1 text-sm [scrollbar-color:var(--color-accent)_transparent] [scrollbar-width:thin] lg:max-h-none"
        >
          {log.length === 0 && <li className="text-text-muted">No turns yet. Draw a card to start.</li>}
          {log.map((turn, i) => (
            <li key={i} className="panel-section flex items-start gap-2 px-2 py-1.5">
              <span className="w-5 shrink-0 text-right text-text-muted">{i + 1}.</span>
              <MiniCard card={turn.card} />
              <span className="min-w-0">
                <span className="font-semibold">
                  P{turn.player} ({NAMES[turn.color]})
                </span>{' '}
                <span className="text-text-muted">drew {cardSprite(turn.card).alt}</span>
                {turn.moves.length > 0 && (
                  <span className="block font-mono text-text-accent">{turn.moves.join(', ')}</span>
                )}
                {turn.note && <span className="block font-semibold text-accent-soft">{turn.note}</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}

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
