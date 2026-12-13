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
        // Drawn as SVG text, not HTML text: some phone browsers ignore
        // paint-order on HTML text (the outline then covers the fill) or
        // recolour HTML text in their dark mode, and pieces came out all white.
        <svg
          role="img"
          aria-label={sprite.alt}
          viewBox="0 0 100 100"
          className={`h-[calc(var(--piece-scale)*100%)] w-[calc(var(--piece-scale)*100%)] overflow-visible ${
            piece.color === 'w' ? 'piece-white' : 'piece-black'
          }`}
        >
          <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fontSize="78">
            {sprite.fallback}
            {TEXT_STYLE}
          </text>
        </svg>
      )}
    </span>
  );
}
