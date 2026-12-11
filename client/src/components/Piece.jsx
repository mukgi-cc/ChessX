import { pieceSprite } from '../config/sprites.js';

const TEXT_STYLE = '︎'; // show as a text character, not a colour emoji

// One chess piece. Fills whatever box it's put in (a board square, a
// promotion button); its size there is set by --piece-scale in index.css.
// Shows the image from config/sprites.js if there is one, else the fallback
// symbol, coloured by .piece-white / .piece-black in index.css.
export default function Piece({ piece }) {
  const sprite = pieceSprite(piece);

  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center [container-type:size]">
      {sprite.image ? (
        <img
          src={sprite.image}
          alt={sprite.alt}
          draggable={false}
          className="h-[calc(var(--piece-scale)*100%)] w-[calc(var(--piece-scale)*100%)] object-contain"
        />
      ) : (
        <span
          role="img"
          aria-label={sprite.alt}
          className={`text-[calc(var(--piece-scale)*78cqh)] leading-none ${
            piece.color === 'w' ? 'piece-white' : 'piece-black'
          }`}
        >
          {sprite.fallback}
          {TEXT_STYLE}
        </span>
      )}
    </span>
  );
}
