// The ChessX deck.
// Cards (see CARD_TYPES in shared/constants.js):
//   1, 2, 3  – make that many chess moves this turn
//   Reverse  – board flips, players switch sides
//   Skip     – the player who drew it loses their turn
// 18 cards in each of the 4 colours (CARD_COLORS) = 72 cards (see CARDS_PER_COLOUR).
// Colour does nothing yet (MVP). Rules: docs/game-rules.md.

import { CARD_COLORS, CARD_TYPES } from '../constants.js';

// How many copies of each card there are per colour. This sets how often
// each card is drawn: more copies = more common. Change these to change the
// deck. With 18 cards per colour the chance of drawing each card is:
//   1 move   6/18 = 33%  most common
//   2 moves  6/18 = 33%  most common
//   Skip     3/18 = 17%
//   3 moves  2/18 = 11%  rare
//   Reverse  1/18 =  6%  rarest (like a +4 in Uno, about 4%)
export const CARDS_PER_COLOUR = {
  [CARD_TYPES.ONE]: 6,
  [CARD_TYPES.TWO]: 6,
  [CARD_TYPES.SKIP]: 3,
  [CARD_TYPES.THREE]: 2,
  [CARD_TYPES.REVERSE]: 1,
};

// Every card in the game, unshuffled. Each card is { id, color, value }.
export function createCards() {
  let id = 0;
  return CARD_COLORS.flatMap((color) =>
    Object.entries(CARDS_PER_COLOUR).flatMap(([value, copies]) =>
      Array.from({ length: copies }, () => ({ id: id++, color, value })),
    ),
  );
}

// Fisher–Yates shuffle. Returns a new array.
export function shuffle(cards, random = Math.random) {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// A draw pile and a discard pile. When the draw pile runs out, the
// discard pile is shuffled to make a new one.
export class Deck {
  constructor({ random = Math.random } = {}) {
    this._random = random;
    this.drawPile = shuffle(createCards(), random);
    this.discardPile = [];
  }

  draw() {
    if (this.drawPile.length === 0) {
      this.drawPile = shuffle(this.discardPile, this._random);
      this.discardPile = [];
    }
    return this.drawPile.pop();
  }

  discard(card) {
    this.discardPile.push(card);
  }

  get remaining() {
    return this.drawPile.length;
  }
}
