import { describe, expect, test } from 'vitest';
import { createCards, Deck, MAX_REVERSES_PER_MATCH } from '@shared';

describe('the deck', () => {
  test('has 66 cards', () => {
    expect(createCards()).toHaveLength(66);
  });

  test('has 6 Skip cards in total', () => {
    const skips = createCards().filter((card) => card.value === 'skip');
    expect(skips).toHaveLength(6);
  });

  test('has four Reverse cards, one in each colour', () => {
    const reverses = createCards().filter((card) => card.value === 'reverse');
    expect(reverses.map((card) => card.color)).toEqual(['red', 'yellow', 'green', 'blue']);
  });

  test('used cards are shuffled back in when the deck runs out', () => {
    const deck = new Deck();
    while (deck.remaining > 0) deck.discard(deck.draw());

    expect(deck.draw()).toBeDefined();
    expect(deck.remaining).toBeGreaterThan(0);
  });

  test('never gives more than 3 Reverse cards in a match', () => {
    const deck = new Deck();
    let reverses = 0;
    // 500 draws goes through the whole deck several times.
    for (let i = 0; i < 500; i++) {
      const card = deck.draw();
      if (card.value === 'reverse') reverses += 1;
      deck.discard(card);
    }
    expect(reverses).toBe(MAX_REVERSES_PER_MATCH);
  });
});
