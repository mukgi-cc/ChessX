// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GameScreen from '../../client/src/screens/GameScreen.jsx';

afterEach(cleanup);

test('the menu button opens and closes the Game Tracker', () => {
  render(<GameScreen goTo={vi.fn()} />);
  const button = screen.getByRole('button', { name: 'Open Game Tracker' });
  const tracker = document.getElementById('game-tracker').parentElement;

  expect(tracker.classList.contains('hidden')).toBe(true); // closed to begin with

  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(tracker.classList.contains('hidden')).toBe(false);

  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(tracker.classList.contains('hidden')).toBe(true);
});
