import { pieceSprite } from '../config/sprites.js';

// One chess piece: always the PNG from client/src/assets/pieces/. Never a text
// symbol, because phones swap those for their own emoji. Fills whatever box
// it's put in (a board square, a promotion button); its size there is set by
// --piece-scale in index.css.
export default function Piece({ piece }) {
  const sprite = pieceSprite(piece);

  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <img
        src={sprite.image}
        alt={sprite.alt}
        draggable={false}
        className="h-[calc(var(--piece-scale)*100%)] w-[calc(var(--piece-scale)*100%)] object-contain"
      />
    </span>
  );
}
