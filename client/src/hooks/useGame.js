import { useCallback, useEffect, useMemo, useState } from 'react';
import { CardGame } from '@shared';

// All the game state the screen needs, in one place.
// Screens and components only read from this and call its actions.
// The rules themselves live in shared/game/turnManager.js (CardGame).
export default function useGame({ white = 1 } = {}) {
  // One game for the whole match. It changes in place, so after each
  // change we bump `version` to tell React to redraw.
  const [game] = useState(() => new CardGame({ white }));
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const [selected, setSelected] = useState(null);
  const [promotion, setPromotion] = useState(null); // { from, to }

  const over = game.phase === 'over';
  const running = over ? null : game.current;

  // Chess clock: the clock bars count down on their own (ChessClock.jsx), so
  // the screen doesn't redraw every tick. Here we only wake up when the
  // running clock would reach zero, to end the game.
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(
      () => {
        game.checkTime();
        refresh();
      },
      game.timeLeft(running) + 20,
    );
    return () => clearTimeout(timer);
  }, [game, running, version, refresh]);

  // Worked out once per change to the game (a draw, a move), not on every redraw.
  // `version` changes whenever the game does.
  const state = useMemo(() => {
    const engine = game.engine;
    const board = engine.board();
    return {
      board,
      lastMove: engine.history().at(-1),
      // Highlight any king that's in check.
      checkSquare: board.flat().find((p) => p && p.type === 'k' && engine.inCheck(p.color))?.square ?? null,
      inCheck: game.phase !== 'over' && engine.inCheck(game.currentColor),
      colors: { 1: game.colorOf(1), 2: game.colorOf(2) },
      // Copies, so screens that only redraw on new data see the change.
      log: game.log.map((turn) => ({ ...turn })),
      captures: { 1: [...game.captures[1]], 2: [...game.captures[2]] },
      clock: {
        1: game.clock[1],
        2: game.clock[2],
        running: game.phase === 'over' ? null : game.current,
        since: game.clockStartedAt,
      },
    };
  }, [game, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const targets = useMemo(() => (selected ? game.targets(selected) : []), [game, selected, version]); // eslint-disable-line react-hooks/exhaustive-deps

  // Player 1 sits at the bottom, so the board turns over when Reverse swaps
  // their colour. Only a Reverse ever turns the board.
  const flipped = state.colors[1] === 'b';

  function clearSelection() {
    setSelected(null);
    setPromotion(null);
  }

  function play(from, to, promo) {
    game.move({ from, to, ...(promo ? { promotion: promo } : {}) });
    clearSelection();
    refresh();
  }

  function selectSquare(square) {
    if (game.phase !== 'move' || promotion) return;
    const piece = game.engine.get(square);

    if (selected && targets.includes(square)) {
      const needsPromotion = game.moves(selected).some((m) => m.to === square && m.promotion);
      if (needsPromotion) setPromotion({ from: selected, to: square });
      else play(selected, square);
      return;
    }

    if (piece && piece.color === game.currentColor && square !== selected) setSelected(square);
    else setSelected(null);
  }

  // Stays the same function between redraws, so the cards don't redraw for nothing.
  const draw = useCallback(() => {
    game.draw();
    setSelected(null);
    setPromotion(null);
    refresh();
  }, [game, refresh]);

  return {
    ...state,
    phase: game.phase, // 'draw' | 'move' | 'over'
    current: game.current, // player whose turn it is (1 or 2)
    currentColor: game.currentColor,
    card: game.card,
    movesLeft: game.movesLeft,
    cardsLeft: game.deck.remaining,
    result: game.result,
    action: game.action, // what just happened, for the sounds
    selected,
    targets,
    flipped,
    promotion,

    draw,
    selectSquare,
    promote: (type) => play(promotion.from, promotion.to, type),
    cancelPromotion: () => setPromotion(null),
  };
}
