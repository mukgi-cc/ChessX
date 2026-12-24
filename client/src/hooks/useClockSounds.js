import { useEffect, useRef } from 'react';
import { playSound } from '../lib/sounds.js';

// Seconds left on the running clock → the sound to play at that moment.
const COUNTDOWN = [
  [60, 'minute'],
  [30, 'halfMinute'],
  ...[10, 9, 8, 7, 6, 5, 4].map((s) => [s, 'tick']),
  ...[3, 2, 1].map((s) => [s, 'lastTick']),
];

// Plays a chime when a turn starts and counts down the running clock.
// `clock` is { 1: ms, 2: ms, running, since } (see useGame / useOnlineGame).
// Online, `me` is your player number: you only hear your own turn and clock.
//
// Nothing here redraws the screen. The countdown sets one timer for the next
// sound, worked out from the clock itself, and stops when the clock does
// (turn over, game over, or the screen is left).
export default function useClockSounds(clock, me) {
  const { running, since } = clock;
  const audible = running && (!me || running === me) ? running : null;
  const ms = audible ? clock[audible] : 0;

  // Only a change of player chimes: after a Skip the same player goes on.
  const lastTurn = useRef(null);
  useEffect(() => {
    if (running === lastTurn.current) return;
    lastTurn.current = running;
    if (audible) playSound('turn');
  }, [running, audible]);

  // The last countdown sound each player has had. A clock only goes down, so
  // each sound plays once even if the server's next update puts the time a
  // few milliseconds back up.
  const heard = useRef({ 1: Infinity, 2: Infinity });
  useEffect(() => {
    if (!audible) return;
    const left = () => ms - (Date.now() - since);
    let timer;
    const next = () => {
      const now = left();
      const cue = COUNTDOWN.find(([s]) => s * 1000 < now && s < heard.current[audible]);
      if (!cue) return;
      const [seconds, sound] = cue;
      timer = setTimeout(
        () => {
          heard.current[audible] = seconds;
          // Skip it if the device was asleep and the moment has passed.
          if (left() > (seconds - 1) * 1000) playSound(sound);
          next();
        },
        now - seconds * 1000,
      );
    };
    next();
    return () => clearTimeout(timer);
  }, [audible, ms, since]);
}
