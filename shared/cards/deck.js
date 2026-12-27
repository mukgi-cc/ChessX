// The ChessX deck.
// Cards (see CARD_TYPES in shared/constants.js):
//   1, 2, 3  – make that many chess moves this turn
//   Reverse  – board flips, players switch sides
//   Skip     – the opponent's next turn is skipped
// 66 cards: 15 in each of the 4 colours (CARDS_PER_COLOUR) plus 6 Skips (SKIPS).
// Colour does nothing yet (MVP). Rules: docs/game-rules.md.

import { CARD_COLORS, CARD_TYPES } from '../constants.js';

// How many copies of each card there are per colour (Skips are below). This
// sets how often each card is drawn: more copies = more common. Change these
// to change the deck. The chance of drawing each card from the full deck is:
//   1 move   24/66 = 36%  most common
//   2 moves  24/66 = 36%  most common
//   3 moves   8/66 = 12%
//   Skip      6/66 =  9%
//   Reverse   4/66 =  6%  rarest (like a +4 in Uno, about 4%)
export const CARDS_PER_COLOUR = {
  [CARD_TYPES.ONE]: 6,
  [CARD_TYPES.TWO]: 6,
  [CARD_TYPES.THREE]: 2,
  [CARD_TYPES.REVERSE]: 1,
};

// 6 Skips in the whole deck. 6 doesn't split evenly over 4 colours, so two
// colours have one more (colour does nothing in the game).
export const SKIPS = { red: 2, yellow: 2, green: 1, blue: 1 };

// At most this many Reverse cards can be drawn in one match, counted across
// both players and through reshuffles. A new match has a new deck, so it
// starts counting again.
export const MAX_REVERSES_PER_MATCH = 3;

const isReverse = (card) => card.value === CARD_TYPES.REVERSE;

// Every card in the game, unshuffled. Each card is { id, color, value }.
export function createCards() {
  let id = 0;
  return CARD_COLORS.flatMap((color) =>
    Object.entries({ ...CARDS_PER_COLOUR, [CARD_TYPES.SKIP]: SKIPS[color] }).flatMap(([value, copies]) =>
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
