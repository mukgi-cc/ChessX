import { useEffect } from 'react';
import { setTicking } from '../lib/gameSounds.js';

const LOW_TIME_MS = 60_000;

// Ticks while a clock is running with less than a minute left.
// `clock` is { 1: ms, 2: ms, running, since } (see useGame / useOnlineGame).
// Online, `me` is your player number: you only hear your own clock, never
// your opponent's. On a shared screen it's whoever's turn it is.
//
// Nothing here redraws the screen: it works out from the clock when the
// minute starts and ends, and sets one timer for each.
export default function useLowTimeSound(clock, me) {
  const { running, since } = clock;
  const audible = running && (!me || running === me);
  const zeroAt = audible ? since + clock[running] : null;

  useEffect(() => {
    if (zeroAt === null) {
      setTicking(null);
      return;
    }
    const left = zeroAt - Date.now();
    setTicking(left > 0 && left < LOW_TIME_MS ? zeroAt : null);
    const start = left >= LOW_TIME_MS ? setTimeout(() => setTicking(zeroAt), left - LOW_TIME_MS) : null;
    const stop = setTimeout(() => setTicking(null), Math.max(0, left));
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [zeroAt]);

  // Leaving the game stops it.
  useEffect(() => () => setTicking(null), []);
}
