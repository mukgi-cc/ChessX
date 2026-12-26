import { describe, expect, test } from 'vitest';
import { gameWithCards } from '../helpers.js';

describe('number cards', () => {
  test('a 1 gives one move, then the other player goes', () => {
    const game = gameWithCards(['1']);
    game.draw();
    game.move('e4');
    expect(game.current).toBe(2);
  });

  test('a 3 gives three moves in a row', () => {
    const game = gameWithCards(['3']);
    game.draw();

    game.move('e4');
    game.move('d4');
    expect(game.current).toBe(1); // still player 1's turn
    expect(game.movesLeft).toBe(1);

    game.move('c4');
    expect(game.current).toBe(2);
  });

  test('you cannot move before drawing a card', () => {
    const game = gameWithCards(['1']);
    expect(game.move('e4')).toBeNull();
  });

  test('an illegal chess move is refused and costs nothing', () => {
    const game = gameWithCards(['1']);
    game.draw();
    expect(game.move({ from: 'e2', to: 'e5' })).toBeNull();
    expect(game.movesLeft).toBe(1);
  });
});

describe('special cards', () => {
  test('Reverse swaps the colours and passes the turn', () => {
    const game = gameWithCards(['reverse']);
    expect(game.colorOf(1)).toBe('w');

    game.draw();

    expect(game.colorOf(1)).toBe('b');
    expect(game.colorOf(2)).toBe('w');
    expect(game.current).toBe(2);
  });

  test('Skip lets the same player draw again', () => {
    const game = gameWithCards(['skip', '1']);
    game.draw();
    expect(game.current).toBe(1);
    expect(game.phase).toBe('draw');
  });
});

describe('check and the end of the game', () => {
  test('giving check ends the turn, even with moves left', () => {
    // White: king e1, rook a1. Black: king e8. Rook to a8 is check.
    const game = gameWithCards(['3'], { fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' });
    game.draw();
    game.move('Ra8+');
    expect(game.current).toBe(2);
    expect(game.phase).toBe('draw');
  });

  test('checkmate wins the game', () => {
    // The black king is stuck behind its own pawns, so rook to a8 is mate.
    const game = gameWithCards(['1'], { fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1' });
    game.draw();
    game.move('Ra8#');
    expect(game.result).toEqual({ reason: 'checkmate', winner: 1 });
  });

  test('stalemate is a draw', () => {
    // Queen to b6 leaves the black king on a8 with no move, but not in check.
    const game = gameWithCards(['1'], { fen: 'k7/8/8/1Q6/8/8/8/4K3 w - - 0 1' });
    game.draw();
    game.move('Qb6');
    expect(game.result).toEqual({ reason: 'stalemate', winner: null });
  });
});

describe('the chess clock', () => {
  test('a player who runs out of time loses', () => {
    let time = 0; // a pretend clock, so the test doesn't have to wait 5 minutes
    const game = gameWithCards(['1'], { now: () => time });

    time = 5 * 60 * 1000;

    expect(game.checkTime()).toBe(true);
    expect(game.result).toEqual({ reason: 'timeout', winner: 2 });
  });

  test("only the current player's clock runs", () => {
    let time = 0;
    const game = gameWithCards(['1'], { now: () => time });
    time = 60 * 1000;
    expect(game.timeLeft(1)).toBe(4 * 60 * 1000);
    expect(game.timeLeft(2)).toBe(5 * 60 * 1000);
  });
});
