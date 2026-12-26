// The server's own checks for an online match. No network and no running server needed.
import { describe, expect, test } from 'vitest';
import { GameSession } from '../../server/gameSession.js';

// A match where player 1 has won rock-paper-scissors, so it's their turn.
function startedMatch() {
  const match = new GameSession();
  match.pick(1, 'rock');
  match.pick(2, 'scissors');
  return match;
}

describe('online match', () => {
  test('the rock-paper-scissors winner goes first', () => {
    const match = startedMatch();
    expect(match.stage).toBe('game');
    expect(match.game.current).toBe(1);
  });

  test('a tie is played again', () => {
    const match = new GameSession();
    match.pick(1, 'rock');
    match.pick(2, 'rock');
    expect(match.stage).toBe('rps');
    expect(match.round).toBe(2);
  });

  test("a player cannot see the opponent's pick early", () => {
    const match = new GameSession();
    match.pick(1, 'rock');

    const whatPlayer2Sees = match.view(2);

    expect(whatPlayer2Sees.rps.opponentPicked).toBe(true);
    expect(JSON.stringify(whatPlayer2Sees)).not.toContain('rock');
  });

  test('a player cannot draw when it is not their turn', () => {
    const match = startedMatch();
    expect(match.draw(2)).toEqual({ ok: false, error: "It's not your turn." });
  });

  test('resigning gives the other player the win', () => {
    const match = startedMatch();
    match.resign(1);
    expect(match.game.result).toEqual({ reason: 'resign', winner: 2 });
  });

  test('a rematch needs both players', () => {
    const match = startedMatch();
    match.resign(1);

    match.requestRematch(1);
    expect(match.stage).toBe('game');

    match.requestRematch(2);
    expect(match.stage).toBe('rps');
  });
});
