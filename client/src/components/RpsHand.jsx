import { RPS_SPRITES } from '../config/sprites.js';
import HandArt from './HandArt.jsx';

// One rock-paper-scissors hand on a board square: 'rock', 'paper' or
// 'scissors'. Dark square normally, light when `selected` (the winner). Size comes from --hand-size in index.css, shrinking on small
// screens. Shows the image from config/sprites.js if there is one, else the
// drawn outlined hand (HandArt.jsx).
export default function RpsHand({ choice, onClick, selected = false, flipped = false }) {
  const sprite = RPS_SPRITES[choice];
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={sprite.alt}
      className={`box-border flex h-[min(var(--hand-size),28vw,40dvh)] w-[min(var(--hand-size),28vw,40dvh)] items-center justify-center rounded-square p-[min(1.75rem,3.5vw)] transition-colors ${
        selected ? 'bg-board-light' : 'bg-board-dark'
      } ${
        onClick
          ? 'cursor-pointer hover:bg-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-soft active:scale-[0.97]'
          : ''
      }`}
    >
      {sprite.image ? (
        <img
          src={sprite.image}
          alt={sprite.alt}
          draggable={false}
          className={`h-full w-full object-contain ${flipped ? '-scale-x-100' : ''}`}
        />
      ) : (
        <HandArt choice={choice} className={flipped ? '-scale-x-100' : ''} />
      )}
    </Tag>
  );
}
