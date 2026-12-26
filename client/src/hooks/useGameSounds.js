import { useEffect, useRef } from 'react';
import { playEvent } from '../lib/gameSounds.js';

// Plays the sound for each thing that happens in the game: a card drawn, a
// move, a capture, castling. `action` is the state machine's last accepted
// step, { id, events } (see shared/game/turnMachine.js), so refused moves
// make no sound. Online it comes from the server, so you hear both players.
//
// Ids go up by one. The action that's already there when the screen opens
// (after a reload) and anything missed while disconnected stay silent.
export default function useGameSounds(action) {
  const lastId = useRef(null);
  useEffect(() => {
    const isNext = action.id === lastId.current + 1 && lastId.current !== null;
    lastId.current = action.id;
    if (isNext) action.events.forEach((event) => playEvent(event.type));
  }, [action]);
}
