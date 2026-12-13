import { useId } from 'react';
import { CARD_FILL, VIBRANIUM } from '../config/sprites.js';

// The drawn "vibranium purple" card, used until real card images are
// dropped into client/src/assets/cards/. Drawn as SVG at the 120 x 180
// design size and scaled to fit, so it stays sharp at any size.

const W = 120;
const H = 180;

function Frame({ ids, children }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="card-art block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={ids.body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={VIBRANIUM.mid} />
          <stop offset="0.5" stopColor={VIBRANIUM.deep} />
          <stop offset="1" stopColor={VIBRANIUM.mid} />
        </linearGradient>
        <linearGradient id={ids.edge} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={VIBRANIUM.shine} />
          <stop offset="0.35" stopColor={VIBRANIUM.glow} />
          <stop offset="0.65" stopColor={VIBRANIUM.bright} />
          <stop offset="1" stopColor={VIBRANIUM.shine} />
        </linearGradient>
        <linearGradient id={ids.gloss} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={ids.glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={W} height={H} rx="12" fill={`url(#${ids.body})`} />
      {children}
      <rect x="3" y="3" width={W - 6} height={H - 6} rx="10" fill="none" stroke={`url(#${ids.edge})`} strokeWidth="3" />
      <path d={`M3 13 Q3 3 13 3 H${W - 20} L3 ${H - 40} Z`} fill={`url(#${ids.gloss})`} />
    </svg>
  );
}

function useIds() {
  const id = useId().replace(/:/g, '');
  return { body: `b${id}`, edge: `e${id}`, gloss: `g${id}`, glow: `w${id}`, oval: `o${id}` };
}

// Card back: vibranium purple with a big X where the logo would be.
export function CardBack() {
  const ids = useIds();
  return (
    <Frame ids={ids}>
      <defs>
        <radialGradient id={ids.oval} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor={VIBRANIUM.glow} />
          <stop offset="0.6" stopColor={VIBRANIUM.bright} />
          <stop offset="1" stopColor={VIBRANIUM.mid} />
        </radialGradient>
      </defs>
      <ellipse
        cx={W / 2}
        cy={H / 2}
        rx="40"
        ry="70"
        transform={`rotate(28 ${W / 2} ${H / 2})`}
        fill={`url(#${ids.oval})`}
        stroke={VIBRANIUM.shine}
        strokeWidth="2.5"
        filter={`url(#${ids.glow})`}
      />
      <text
        x={W / 2}
        y={H / 2 + 26}
        textAnchor="middle"
        fontFamily="Arial Black, Arial, sans-serif"
        fontWeight="900"
        fontSize="78"
        fill="#fff"
        stroke={VIBRANIUM.deep}
        strokeWidth="2.5"
        paintOrder="stroke"
        filter={`url(#${ids.glow})`}
      >
        X
      </text>
    </Frame>
  );
}

// Card front: same purple frame, the card's colour inside, the value big
// in the middle and small in two corners.
export function CardFront({ color, label }) {
  const ids = useIds();
  const fill = CARD_FILL[color];
  const big = label.length > 1 ? 40 : 56;
  const corner = (x, y, rotate) => (
    <text
      x={x}
      y={y}
      transform={rotate ? `rotate(180 ${x} ${y - 6})` : undefined}
      textAnchor="middle"
      fontFamily="Arial Black, Arial, sans-serif"
      fontWeight="900"
      fontSize="16"
      fill="#fff"
      stroke={VIBRANIUM.deep}
      strokeWidth="1.5"
      paintOrder="stroke"
    >
      {label}
    </text>
  );

  return (
    <Frame ids={ids}>
      <rect x="10" y="10" width={W - 20} height={H - 20} rx="7" fill={fill} />
      <rect x="10" y="10" width={W - 20} height={H - 20} rx="7" fill={VIBRANIUM.deep} opacity="0.18" />
      <ellipse
        cx={W / 2}
        cy={H / 2}
        rx="36"
        ry="62"
        transform={`rotate(28 ${W / 2} ${H / 2})`}
        fill={VIBRANIUM.deep}
        stroke={VIBRANIUM.glow}
        strokeWidth="3"
        filter={`url(#${ids.glow})`}
      />
      <text
        x={W / 2}
        y={H / 2 + big * 0.36}
        textAnchor="middle"
        fontFamily="Arial Black, Arial, sans-serif"
        fontWeight="900"
        fontSize={big}
        fill={fill}
        stroke="#fff"
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        {label}
      </text>
      {corner(22, 30)}
      {corner(W - 22, H - 18, true)}
    </Frame>
  );
}
