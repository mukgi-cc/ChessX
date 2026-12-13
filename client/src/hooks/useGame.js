import { useEffect, useState } from 'react';
import { CardGame } from '@shared';

// All the game state the screen needs, in one place.
// Screens and components only read from this and call its actions.
// The rules themselves live in shared/game/turnManager.js (CardGame).
export default function useGame({ white = 1 } = {}) {
  // One game for the whole match. It changes in place, so after each
  // change we bump `version` to tell React to redraw.
  const [game] = useState(() => new CardGame({ white }));
  const [, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);

  const [selected, setSelected] = useState(null);
  const [manualFlip, setManualFlip] = useState(false);
  const [promotion, setPromotion] = useState(null); // { from, to }

  // Chess clock: redraw a few times a second so the running clock counts
  // down, and end the game when it reaches zero.
  const over = game.phase === 'over';
  useEffect(() => {
    if (over) return;
    const timer = setInterval(() => {
      game.checkTime();
      refresh();
    }, 250);
    return () => clearInterval(timer);
  }, [game, over]);

  const engine = game.engine;
  const history = engine.history();
  const targets = selected ? game.targets(selected) : [];

  // Highlight any king that's in check.
  const checkSquare =
    engine
      .board()
      .flat()
      .find((p) => p && p.type === 'k' && engine.inCheck(p.color))?.square ?? null;

  // Player 1 sits at the bottom, so the board turns over when Reverse swaps
  // their colour. "Flip board" turns it over by hand on top of that.
  const flipped = (game.colorOf(1) === 'b') !== manualFlip;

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
    const piece = engine.get(square);

    if (selected && targets.includes(square)) {
      const needsPromotion = game.moves(selected).some((m) => m.to === square && m.promotion);
      if (needsPromotion) setPromotion({ from: selected, to: square });
      else play(selected, square);
      return;
    }

    if (piece && piece.color === game.currentColor && square !== selected) setSelected(square);
    else setSelected(null);
  }

  return {
    board: engine.board(),
    phase: game.phase, // 'draw' | 'move' | 'over'
    current: game.current, // player whose turn it is (1 or 2)
    currentColor: game.currentColor,
    colors: { 1: game.colorOf(1), 2: game.colorOf(2) },
    inCheck: game.phase !== 'over' && engine.inCheck(game.currentColor),
    card: game.card,
    movesLeft: game.movesLeft,
    cardsLeft: game.deck.remaining,
    result: game.result,
    log: game.log,
    captures: game.captures,
    clock: { 1: game.timeLeft(1), 2: game.timeLeft(2), running: over ? null : game.current },
    lastMove: history.at(-1),
    selected,
    targets,
    checkSquare,
    flipped,
    promotion,

    draw() {
      game.draw();
      clearSelection();
      refresh();
    },
    selectSquare,
    promote: (type) => play(promotion.from, promotion.to, type),
    cancelPromotion: () => setPromotion(null),
    flip: () => setManualFlip((f) => !f),
  };
}
