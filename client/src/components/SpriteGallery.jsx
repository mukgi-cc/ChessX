import { CARD_COLORS, CARD_TYPES } from '@shared';
import { PIECE_SPRITES, CARD_SPRITES, RPS_SPRITES } from '../config/sprites.js';
import Piece from './Piece.jsx';
import SquareArt from './SquareArt.jsx';
import Card from './Card.jsx';
import RpsHand from './RpsHand.jsx';

// Every sprite on one page, to check your art after swapping it in.
// Open http://localhost:5173/?sprites
export default function SpriteGallery() {
  const label = (s) => (
    <span className="text-xs text-text-muted">
      {s.file}
      {s.image ? ' ✓' : ''}
    </span>
  );

  return (
    <div className="flex w-full max-w-5xl flex-col gap-8">
      <section>
        <h2 className="title-gradient mb-3 text-xl font-black tracking-[0.12em] uppercase">Pieces</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(PIECE_SPRITES).map(([key, s]) => (
            <div key={key} className="flex flex-col items-center gap-1">
              <div className="relative h-[var(--square-size)] w-[var(--square-size)]">
                <SquareArt name="light" />
                <Piece piece={{ color: key[0], type: key[1] }} />
              </div>
              {label(s)}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="title-gradient mb-3 text-xl font-black tracking-[0.12em] uppercase">Cards</h2>
        <div className="flex flex-wrap gap-3">
          {CARD_COLORS.flatMap((color) =>
            Object.values(CARD_TYPES).map((value) => (
              <div key={color + value} className="flex flex-col items-center gap-1">
                <Card card={{ color, value }} />
                {label(CARD_SPRITES[`${color}-${value}`])}
              </div>
            )),
          )}
          <div className="flex flex-col items-center gap-1">
            <Card />
            {label(CARD_SPRITES.back)}
          </div>
        </div>
      </section>

      <section>
        <h2 className="title-gradient mb-3 text-xl font-black tracking-[0.12em] uppercase">Rock-paper-scissors</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(RPS_SPRITES).map(([choice, s]) => (
            <div key={choice} className="flex flex-col items-center gap-1">
              <RpsHand choice={choice} />
              {label(s)}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
