import { RPS_SPRITES } from '../config/sprites.js';
import HandArt from './HandArt.jsx';

// One rock-paper-scissors hand on a dark purple tile: 'rock', 'paper' or
// 'scissors'. Size comes from --hand-size in index.css, shrinking on small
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
      className={`flex aspect-square w-[min(var(--hand-size),28vw)] items-center justify-center rounded-panel bg-panel p-[10%] transition ${
        selected ? 'border-2 border-accent shadow-[0_0_28px_rgb(139_92_246/0.55)]' : 'border border-line'
      } ${
        onClick
          ? 'cursor-pointer hover:border-accent hover:shadow-[0_0_18px_rgb(139_92_246/0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft active:scale-[0.97]'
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
