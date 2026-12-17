import { memo } from 'react';
import Card from './Card.jsx';

// The cards, to the left of the board (above it on phones).
// Draw phase: the deck glows – tap it to draw.
// Move phase: the drawn card is face up, with the moves left under it.
// `canDraw` is false online while it's the opponent's turn to draw.
export default memo(function CardArea({ phase, card, movesLeft, onDraw, canDraw = phase === 'draw' }) {
  const drawing = phase === 'draw' && canDraw;

  return (
    <div className="flex shrink-0 flex-col items-center gap-3 sm:gap-4">
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          {/* The glow is drawn once; the pulse only fades it in and out, which
              phones can do without repainting the glow every frame. */}
          {drawing && <span aria-hidden className="deck-glow" />}
          <Card onClick={drawing ? onDraw : undefined} />
        </div>
        <span className="text-center text-xs text-text-muted sm:text-sm">
          {drawing ? <span className="font-semibold text-accent-soft">Tap to draw</span> : 'Deck'}
        </span>
      </div>

      {card && (
        <div className="flex flex-col items-center gap-2">
          {/* key = card id, so each new card plays the flip animation */}
          <Card key={card.id} card={card} className="animate-[card-flip_0.35s_ease-out]" />
          <span className="text-center text-xs font-semibold sm:text-sm">
            {phase === 'move' ? (
              <span className="text-accent-soft">
                {movesLeft} move{movesLeft === 1 ? '' : 's'} left
              </span>
            ) : (
              <span className="text-text-muted">Last card</span>
            )}
          </span>
        </div>
      )}
    </div>
  );
});
