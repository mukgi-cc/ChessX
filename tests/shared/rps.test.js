// The simplest tests in the project. Start here: docs/testing.md
import { describe, expect, test } from 'vitest';
import { rpsWinner } from '@shared';

describe('rock-paper-scissors', () => {
  test('rock beats scissors', () => {
    expect(rpsWinner('rock', 'scissors')).toBe(1); // 1 = the first player wins
  });

  test('scissors loses to rock', () => {
    expect(rpsWinner('scissors', 'rock')).toBe(2);
  });

  test('paper beats rock', () => {
    expect(rpsWinner('paper', 'rock')).toBe(1);
  });

  test('scissors beats paper', () => {
    expect(rpsWinner('scissors', 'paper')).toBe(1);
  });

  test('the same pick is a tie', () => {
    expect(rpsWinner('paper', 'paper')).toBe(0);
  });

  test('anything else is refused', () => {
    expect(() => rpsWinner('rock', 'lizard')).toThrow();
  });
});
