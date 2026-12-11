// Values used everywhere in the game rules (client and server).

export const WHITE = 'w';
export const BLACK = 'b';
export const otherColor = (color) => (color === WHITE ? BLACK : WHITE);

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// The card types in the deck. Number cards give that many chess moves.
export const CARD_TYPES = Object.freeze({
  ONE: '1',
  TWO: '2',
  THREE: '3',
  REVERSE: 'reverse', // board flips, players switch sides
  SKIP: 'skip', // effect not decided yet – see docs/game-rules.md
});

// Every card (except the back) comes in one of these colours.
// What colour does in the game is still an open question – see docs/game-rules.md.
export const CARD_COLORS = Object.freeze(['red', 'yellow', 'green', 'blue']);
