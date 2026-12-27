import { memo, useEffect, useState } from 'react';
import { COLOUR_NAMES, playerName } from '../lib/names.js';

// 4:37 – minutes and seconds, rounded up so the clock shows 0:00 only when
// the time is really gone.
function formatClock(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// One player's clock: a bar as wide as the board, above or below it.
// Running = the light board colour with a dot. Paused = dark with a pause sign.
// Online, `me` is your player number, so the bars say "You" and "Opponent".
//
// The bar counts itself down: `ms` is the time left at the moment `since`
// (a Date.now() time), and while it runs only this bar redraws, 4 times a
// second. The rest of the screen redraws only when the game changes.
export default memo(function ChessClock({ player, color, ms: msAtSince, since, running, me }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [running]);
  const ms = running ? msAtSince - Math.max(0, now - since) : msAtSince;

  // The clock belongs to the person, so their name comes first. The colour is
  // a small extra, because a Reverse changes it while the time stays put.
  const name = playerName(player, me);

  return (
    <div
      role="timer"
      aria-label={`${name}, playing ${COLOUR_NAMES[color]}: ${formatClock(ms)} left${running ? ', running' : ''}`}
      className={`flex h-10 w-full items-center gap-2 rounded-square px-3 transition-[background-color] sm:h-12 sm:gap-3 sm:px-4 ${
        running ? 'bg-board-light text-ink' : 'bg-surface text-text-muted'
      }`}
    >
      {running ? (
        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-board-dark" />
      ) : (
        <svg aria-hidden viewBox="0 0 10 10" className="h-2.5 w-2.5 shrink-0" fill="currentColor">
          <path d="M1 0h3v10H1zM6 0h3v10H6z" />
        </svg>
      )}
      <span className="min-w-0 truncate text-sm font-semibold sm:text-base">{name}</span>
      <span className="shrink-0 text-xs sm:text-sm">plays {COLOUR_NAMES[color]}</span>
      {/* "running" / "paused" only on PC: smaller screens need the room for the name */}
      <span className="ml-auto hidden text-sm lg:inline">{running ? 'running' : 'paused'}</span>
      <span className="ml-auto min-w-[3.5ch] shrink-0 text-right font-display text-[1.625rem] leading-none font-bold tabular-nums sm:text-[1.9rem] lg:ml-0">
        {formatClock(ms)}
      </span>
    </div>
  );
});
