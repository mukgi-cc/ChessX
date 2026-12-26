import { CardGame, ChessEngine } from '@shared';

// A game where you decide which cards come up, in order:
//   const game = gameWithCards(['2', 'skip', 'reverse']);
// The first draw is a 2, the second a Skip, the third a Reverse.
// Options:
//   fen      – start from this chess position instead of the normal one
//   ...rest  – anything CardGame takes, for example clockMs
export function gameWithCards(values, { fen, ...options } = {}) {
  const game = new CardGame(options);
  if (fen) game.engine = new ChessEngine(fen);
  // Cards are drawn from the end of the pile, so the first one goes on last.
  const cards = values.map((value, i) => ({ id: `test-${i}`, color: 'red', value }));
  game.deck.drawPile.push(...cards.reverse());
  return game;
}
