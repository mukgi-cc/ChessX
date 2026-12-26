// The ChessX deck.
// Cards (see CARD_TYPES in shared/constants.js):
//   1, 2, 3  – make that many chess moves this turn
//   Reverse  – board flips, players switch sides
//   Skip     – the opponent's next turn is skipped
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

// At most this many Reverse cards can be drawn in one match, counted across
// both players and through reshuffles. A new match has a new deck, so it
// starts counting again.
export const MAX_REVERSES_PER_MATCH = 3;

const isReverse = (card) => card.value === CARD_TYPES.REVERSE;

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
// discard pile is shuffled to make a new one. After MAX_REVERSES_PER_MATCH
// Reverse cards, any that are left come out of the deck for good; the other
// cards stay as they were, so how often they come up compared to each other
// doesn't change.
export class Deck {
  constructor({ random = Math.random } = {}) {
    this._random = random;
    this.drawPile = shuffle(createCards(), random);
    this.discardPile = [];
    this.reversesDrawn = 0;
  }

  draw() {
    if (this.drawPile.length === 0) {
      this.drawPile = shuffle(this.discardPile, this._random);
      this.discardPile = [];
    }
    const card = this.drawPile.pop();
    if (isReverse(card)) {
      this.reversesDrawn += 1;
      if (this._reversesUsedUp) {
        this.drawPile = this.drawPile.filter((c) => !isReverse(c));
        this.discardPile = this.discardPile.filter((c) => !isReverse(c));
      }
    }
    return card;
  }

  discard(card) {
    if (this._reversesUsedUp && isReverse(card)) return; // out of the game
    this.discardPile.push(card);
  }

  get _reversesUsedUp() {
    return this.reversesDrawn >= MAX_REVERSES_PER_MATCH;
  }

  get remaining() {
    return this.drawPile.length;
  }
}
