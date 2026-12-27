// Every picture in the game, in one place: chess pieces, cards and
// rock-paper-scissors hands.
//
// HOW TO SWAP IN YOUR OWN ART
// Drop an image into client/src/assets/ with the file name listed below
// (png, svg, webp or jpg). It is picked up automatically: no code change.
//   pieces/white-king.png   pieces/black-pawn.png   ...  (512 x 512)
//   cards/red-1.png  cards/blue-skip.png  cards/back.png  (120 x 180)
//   rps/rock.png  rps/paper.png  rps/scissors.png          (160 x 160)
// Until a file exists, a fallback is shown instead: a text character for
// pieces, the drawn vibranium card, or the drawn outlined hand.
// To change the size things are drawn at, edit the variables at the top of
// client/src/index.css (--square-size, --card-width, --hand-size, ...).

import { CARD_COLORS, CARD_TYPES } from '@shared';

// All images in the asset folders, found when the app is built.
const FILES = import.meta.glob('../assets/{pieces,cards,rps}/*.{png,svg,webp,jpg,jpeg}', {
  eager: true,
  import: 'default',
});

// The image for 'pieces/white-king' (any extension), or null if there isn't one.
export function findArt(name) {
  const match = Object.keys(FILES).find((path) => path.replace(/^\.\.\/assets\//, '').replace(/\.\w+$/, '') === name);
  return match ? FILES[match] : null;
}

const sprite = (file, fallback, alt) => ({ file, image: findArt(file), fallback, alt });

// ---- Chess pieces ---------------------------------------------------------
// Key = colour + piece letter, as the chess engine uses them ('w' + 'k').
// Fallback: the solid chess symbol, coloured white or black by CSS.

const PIECE_NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const PIECE_GLYPHS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const COLOUR_NAMES = { w: 'white', b: 'black' };

export const PIECE_SPRITES = Object.fromEntries(
  Object.entries(COLOUR_NAMES).flatMap(([color, colourName]) =>
    Object.entries(PIECE_NAMES).map(([type, pieceName]) => [
      color + type,
      sprite(`pieces/${colourName}-${pieceName}`, PIECE_GLYPHS[type], `${capitalise(colourName)} ${pieceName}`),
    ]),
  ),
);

export const pieceSprite = (piece) => PIECE_SPRITES[piece.color + piece.type];

// ---- Cards ----------------------------------------------------------------
// Key = colour + '-' + value, e.g. 'red-1', 'blue-skip'. Plus 'back'.

const CARD_LABELS = {
  [CARD_TYPES.ONE]: '1',
  [CARD_TYPES.TWO]: '2',
  [CARD_TYPES.THREE]: '3',
  [CARD_TYPES.REVERSE]: '⇄',
  [CARD_TYPES.SKIP]: '⊘',
};

const CARD_NAMES = {
  [CARD_TYPES.ONE]: '1',
  [CARD_TYPES.TWO]: '2',
  [CARD_TYPES.THREE]: '3',
  [CARD_TYPES.REVERSE]: 'Reverse',
  [CARD_TYPES.SKIP]: 'Skip',
};

// Colours used to draw the fallback cards.
export const CARD_FILL = { red: '#D72600', yellow: '#ECD407', green: '#379711', blue: '#0956BF' };

// Vibranium palette – change these to restyle every card. Kept as plain
// colours (not CSS variables) because the card art is SVG.
export const VIBRANIUM = {
  deep: '#14032b',
  mid: '#3b0a7a',
  bright: '#7c3aed',
  glow: '#c084fc',
  shine: '#f3e8ff',
};

// Main menu colours. These point at the theme in index.css (@theme), so
// the menu and every other screen share one set of colours: change them there.
export const MENU = {
  cardFrom: 'var(--color-panel)', // card background, top
  cardTo: 'var(--color-panel-deep)', // card background, bottom
  glow: 'var(--color-glow)', // purple glow behind the card and from its bottom
  border: 'var(--color-accent)',
  titleFrom: 'var(--color-text)', // CHESSX title gradient, top
  titleTo: 'var(--color-accent-soft)', // CHESSX title gradient, bottom
  buttonFrom: 'var(--color-accent-light)', // Play Local, left
  buttonTo: 'var(--color-accent-dark)', // Play Local, right
  text: 'var(--color-text-accent)', // outlined button text
};

export const CARD_SPRITES = {
  ...Object.fromEntries(
    CARD_COLORS.flatMap((color) =>
      Object.values(CARD_TYPES).map((value) => [
        `${color}-${value}`,
        {
          ...sprite(`cards/${color}-${value}`, CARD_LABELS[value], `${capitalise(color)} ${CARD_NAMES[value]}`),
          color,
          value,
        },
      ]),
    ),
  ),
  back: { ...sprite('cards/back', 'X', 'Card back'), color: null, value: null },
};

export const cardSprite = (card) => (card ? CARD_SPRITES[`${card.color}-${card.value}`] : CARD_SPRITES.back);

// ---- Rock-paper-scissors hands ---------------------------------------------

export const RPS_SPRITES = {
  // No text fallback: until an image exists, RpsHand draws the outlined
  // purple hand from components/HandArt.jsx.
  rock: sprite('rps/rock', null, 'Rock'),
  paper: sprite('rps/paper', null, 'Paper'),
  scissors: sprite('rps/scissors', null, 'Scissors'),
};

function capitalise(word) {
  return word[0].toUpperCase() + word.slice(1);
}
