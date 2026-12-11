import { useEffect, useState } from 'react';
import useOnline, { online } from './useOnline.js';

// Online rock-paper-scissors. Same shape as useRps(), so RpsScreen draws both.
//
// You only ever see your own pick. The server keeps both picks and only
// sends them once both are in (room.rps.last); then we play the same
// "Rock… Paper… Scissors… Shoot!" countdown and show the result.
//   pick → waiting (for the opponent) → reveal (countdown) → result

const COUNTDOWN = ['Rock…', 'Paper…', 'Scissors…', 'Shoot!'];
const STEP_MS = 450;

export default function useOnlineRps() {
  const { room, revealAt } = useOnline();
  const rps = room?.rps;
  const last = rps?.last;

  // Reveals from before this screen opened (e.g. after a reload) aren't replayed.
  const [seenRound, setSeenRound] = useState(() => last?.round ?? 0);
  const showing = last && last.round > seenRound ? last : null;

  // Countdown step for the reveal being shown, ticked by a timer.
  const [tick, setTick] = useState({ round: 0, step: 0 });
  const step = showing && tick.round === showing.round ? tick.step : 0;
  const counting = Boolean(showing) && step < COUNTDOWN.length;

  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - revealAt) / STEP_MS);
      setTick({ round: showing.round, step: Math.min(elapsed, COUNTDOWN.length) });
    }, 100);
    return () => clearInterval(timer);
  }, [counting, revealAt, showing?.round]);

  let phase;
  if (showing) phase = counting ? 'reveal' : 'result';
  else if (rps?.myPick) phase = 'waiting';
  else phase = 'pick';

  const me = room?.me ?? 1;
  return {
    phase,
    me,
    picking: phase === 'pick' ? me : null,
    myPick: rps?.myPick ?? null,
    opponentPicked: Boolean(rps?.opponentPicked),
    picks: phase === 'result' ? showing.picks : { 1: null, 2: null },
    countdown: phase === 'reveal' ? COUNTDOWN[Math.min(step, COUNTDOWN.length - 1)] : null,
    winner: phase === 'result' ? showing.winner : null,

    pick: (choice) => online.pick(choice),
    // After a tie: back to picking (the server already started the next round).
    playAgain: () => setSeenRound(last?.round ?? 0),
  };
}
