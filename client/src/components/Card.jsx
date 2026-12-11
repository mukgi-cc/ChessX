import { cardSprite } from '../config/sprites.js';
import { CardBack, CardFront } from './CardArt.jsx';

// One card. `card` is { color, value } (e.g. { color: 'red', value: '2' });
// leave it out to show the card back. Size comes from --card-width,
// --card-height and --card-radius in index.css, shrinking on small screens.
// Shows the image from config/sprites.js if there is one, else the drawn
// vibranium purple card (CardArt.jsx).
export default function Card({ card, onClick, selected = false, glow = false, className = '' }) {
  const sprite = cardSprite(card);
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? `${sprite.alt} – tap to draw` : sprite.alt}
      className={`relative aspect-[var(--card-width)/var(--card-height)] w-[min(calc(var(--card-width)*1px),22vw)] shrink-0 overflow-hidden rounded-[var(--card-radius)] shadow-lg ${
        selected ? '-translate-y-3 ring-4 ring-accent' : ''
      } ${glow ? 'animate-[card-glow_1.6s_ease-in-out_infinite]' : ''} ${
        onClick ? 'cursor-pointer transition-transform hover:-translate-y-1' : ''
      } ${className}`}
    >
      {sprite.image ? (
        <img src={sprite.image} alt={sprite.alt} draggable={false} className="h-full w-full object-cover" />
      ) : sprite.color ? (
        <CardFront color={sprite.color} label={sprite.fallback} />
      ) : (
        <CardBack />
      )}
    </Tag>
  );
}
