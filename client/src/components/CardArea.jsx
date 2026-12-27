import { memo } from 'react';
import Card from './Card.jsx';

// The cards. On PC: a column to the left of the board. On phones and tablets
// (below 1024px): one row under your timer, deck on the left and drawn card on
// the right, each with its caption beside it to save height.
// Draw phase: the deck glows – tap it to draw.
// Move phase: the drawn card is face up, with the moves left under it.
// `canDraw` is false online while it's the opponent's turn to draw.
// Below 1024px the cards also shrink with the screen's height, so the deck
// fits under the board on a small phone.
const SMALL = 'max-lg:w-[min(calc(var(--card-width)*1px),20vw,max(56px,9dvh))]';
const SLOT = 'flex items-center justify-center gap-2 lg:flex-col';

export default memo(function CardArea({ phase, card, movesLeft, onDraw, canDraw = phase === 'draw' }) {
  const drawing = phase === 'draw' && canDraw;

  return (
    <div className="grid w-full max-w-md shrink-0 grid-cols-2 max-lg:order-last max-lg:[--card-radius:7px] lg:flex lg:w-auto lg:flex-col lg:items-center lg:gap-4">
      <div className={SLOT}>
        <div className="relative">
          {/* The glow is drawn once; the pulse only fades it in and out, which
              phones can do without repainting the glow every frame. */}
          {drawing && <span aria-hidden className="deck-glow" />}
          <Card onClick={drawing ? onDraw : undefined} className={SMALL} />
        </div>
        <span className="text-center text-xs text-text-muted sm:text-sm">
          {drawing ? <span className="font-semibold text-accent-soft">Tap to draw</span> : 'Deck'}
        </span>
      </div>

      {card && (
        <div className={SLOT}>
          {/* key = card id, so each new card plays the flip animation */}
          <Card key={card.id} card={card} className={`animate-[card-flip_0.35s_ease-out] ${SMALL}`} />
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
