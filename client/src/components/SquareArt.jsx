import { SQUARE_SPRITES } from '../config/sprites.js';

// The colour of one board square, as an image that fills the box it's put in,
// so it fits any screen size. An image instead of a CSS colour because dark-mode
// extensions (Dark Reader and others) rewrite CSS colours but leave images alone.
// name: 'light', 'dark', 'selected-light', 'last-dark', 'check', ...
export default function SquareArt({ name, className = '' }) {
  return (
    <img
      src={SQUARE_SPRITES[name]}
      alt=""
      draggable={false}
      className={`pointer-events-none absolute inset-0 h-full w-full max-w-none ${className}`}
    />
  );
}
