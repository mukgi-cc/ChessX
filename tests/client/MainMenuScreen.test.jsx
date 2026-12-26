// @vitest-environment happy-dom
// The line above gives this file a pretend browser. Every test that shows
// something on screen needs it as the first line.
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import MainMenuScreen from '../../client/src/screens/MainMenuScreen.jsx';

afterEach(cleanup); // clear the pretend screen after each test

test('Play Local opens rock-paper-scissors', () => {
  const goTo = vi.fn(); // a pretend function that remembers how it was called
  render(<MainMenuScreen goTo={goTo} />);

  fireEvent.click(screen.getByRole('button', { name: 'Play Local' }));

  expect(goTo).toHaveBeenCalledWith('rps');
});

test('Join Lobby opens the lobby ready to type a code', () => {
  const goTo = vi.fn();
  render(<MainMenuScreen goTo={goTo} />);

  fireEvent.click(screen.getByRole('button', { name: 'Join Lobby' }));

  expect(goTo).toHaveBeenCalledWith('lobby', { mode: 'join' });
});
