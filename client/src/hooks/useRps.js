import { useEffect, useState } from 'react';
import { rpsWinner } from '@shared';

// Rock-paper-scissors between Player 1 and Player 2, picks hidden from each other.
//
// Right now both players share one device ("pass and play"):
//   p1-pick → pass (screen covered) → p2-pick → reveal (countdown) → result
//
// The screen only uses what this hook returns (phase, picks, winner and the
// actions), never how picks are collected. For online play this hook gets an
// online version: you only ever see your own pick, the server collects both
// and sends the reveal, and RpsScreen stays the same.

const COUNTDOWN = ['Rock…', 'Paper…', 'Scissors…', 'Shoot!'];
const STEP_MS = 450;

export default function useRps() {
  const [phase, setPhase] = useState('p1-pick');
  const [picks, setPicks] = useState({ 1: null, 2: null });
  const [countdownStep, setCountdownStep] = useState(0);

  // Run the "Rock… Paper… Scissors… Shoot!" countdown, then show the result.
  useEffect(() => {
    if (phase !== 'reveal') return;
    const last = countdownStep >= COUNTDOWN.length - 1;
    const timer = setTimeout(() => (last ? setPhase('result') : setCountdownStep((s) => s + 1)), STEP_MS);
    return () => clearTimeout(timer);
  }, [phase, countdownStep]);

  // 0 = tie, 1 = Player 1 wins, 2 = Player 2 wins (only once revealed).
  const winner = phase === 'result' ? rpsWinner(picks[1], picks[2]) : null;

  return {
    phase,
    // Which player is choosing right now (null when nobody is).
    picking: phase === 'p1-pick' ? 1 : phase === 'p2-pick' ? 2 : null,
    // Picks are only handed to the screen once both are in and revealed.
    picks: phase === 'result' ? picks : { 1: null, 2: null },
    countdown: phase === 'reveal' ? COUNTDOWN[countdownStep] : null,
    winner,

    pick(choice) {
      if (phase === 'p1-pick') {
        setPicks({ 1: choice, 2: null });
        setPhase('pass');
      } else if (phase === 'p2-pick') {
        setPicks((p) => ({ ...p, 2: choice }));
        setCountdownStep(0);
        setPhase('reveal');
      }
    },
    // Player 2 has the device and is ready to pick.
    ready() {
      if (phase === 'pass') setPhase('p2-pick');
    },
    playAgain() {
      setPicks({ 1: null, 2: null });
      setPhase('p1-pick');
    },
  };
}
