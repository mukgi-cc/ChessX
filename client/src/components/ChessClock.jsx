import { memo, useEffect, useState } from 'react';

const NAMES = { w: 'White', b: 'Black' };

// 4:37 – minutes and seconds, rounded up so the clock shows 0:00 only when
// the time is really gone.
function formatClock(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// One player's clock: a bar as wide as the board, above or below it.
// Running = bright purple with a green dot. Paused = dimmed with a pause sign.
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

  const name = me ? (player === me ? 'You' : 'Opponent') : `P${player}`;
  const label = `${name} (${NAMES[color]})`;

  return (
    <div
      role="timer"
      aria-label={`${label}: ${formatClock(ms)} left${running ? ', running' : ''}`}
      className={`flex h-12 w-full items-center gap-3 rounded-control px-4 transition-[opacity,background-color] ${
        running ? 'btn-primary text-white' : 'panel-section text-text-muted opacity-70'
      }`}
    >
      {running ? (
        <span
          aria-hidden
          className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_var(--color-emerald-400)]"
        />
      ) : (
        <span aria-hidden className="text-xs">
          ❚❚
        </span>
      )}
      <span className="font-semibold">{label}</span>
      <span className="ml-auto text-sm">{running ? 'running' : 'paused'}</span>
      <span className="min-w-[3.5ch] text-right text-2xl font-bold tabular-nums">{formatClock(ms)}</span>
    </div>
  );
});
