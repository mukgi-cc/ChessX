// @vitest-environment happy-dom
// Guards against the iPhone bug where pawns turned into emoji and the board
// changed colour (see docs/bug-log.md).
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ChessEngine } from '@shared';
import Board from '../../client/src/components/Board.jsx';
import GameTracker from '../../client/src/components/GameTracker.jsx';
import PromotionPicker from '../../client/src/components/PromotionPicker.jsx';

const read = (path) => readFileSync(path, 'utf8');
const css = read('client/src/index.css');

afterEach(cleanup);

// Every colour in a plain PNG made of red, green and blue values, like the ones in assets/board/.
function pngColours(path) {
  const file = readFileSync(path);
  const width = file.readUInt32BE(16);
  const data = [];
  for (let at = 8; at < file.length; at += file.readUInt32BE(at) + 12) {
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT')
      data.push(file.subarray(at + 8, at + 8 + file.readUInt32BE(at)));
  }
  const pixels = inflateSync(Buffer.concat(data));
  const row = 1 + width * 3; // each row starts with one filter byte (0 = plain)
  const colours = new Set();
  for (let i = 0; i < pixels.length; i++) {
    if (i % row === 0) expect(pixels[i]).toBe(0);
    else if ((i % row) % 3 === 1) colours.add(`#${pixels.toString('hex', i, i + 3)}`);
  }
  return [...colours];
}

const showBoard = (props) =>
  render(<Board board={new ChessEngine().board()} targets={[]} onSquareClick={() => {}} {...props} />).container;

// Which image a square shows, e.g. 'dark' or 'check'.
const squareArt = (container, square) =>
  container
    .querySelector(`[data-square="${square}"] > img`)
    .getAttribute('src')
    .match(/([\w-]+)\.png/)[1];

describe('browsers are told to leave the colours alone', () => {
  const html = read('client/index.html');

  test('the page has the Dark Reader lock', () => {
    expect(html).toMatch(/<meta name="darkreader-lock"/);
  });

  test('the page says it is already dark', () => {
    expect(html).toMatch(/<meta name="color-scheme" content="dark"/);
    expect(css).toMatch(/color-scheme: dark;/);
  });

  test('no colours switch with the device theme', () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
  });
});

describe('board colours', () => {
  test.each([
    ['light', '#d6c8f5', 'board-light'],
    ['dark', '#5f45a0', 'board-dark'],
    ['selected-light', '#f3d36b', 'board-selected-light'],
    ['selected-dark', '#e2bd4f', 'board-selected-dark'],
    ['last-light', '#e8deb0', 'board-last-light'],
    ['last-dark', '#9c8650', 'board-last-dark'],
    ['check', '#e5484d', 'danger'],
  ])('%s square is %s', (file, colour, name) => {
    expect(pngColours(`client/src/assets/board/${file}.png`)).toEqual([colour]);
    expect(css).toContain(`--color-${name}: ${colour};`);
  });

  test('every square is an image, the same after a Reverse', () => {
    for (const flipped of [false, true]) {
      const board = showBoard({ flipped });
      expect(board.querySelectorAll('[data-square] > img')).toHaveLength(64);
      expect(squareArt(board, 'a1')).toBe('dark');
      expect(squareArt(board, 'h1')).toBe('light');
      cleanup();
    }
  });

  test('highlights are images too', () => {
    const board = showBoard({ selected: 'e2', lastMove: { from: 'b8', to: 'c6' }, checkSquare: 'e8' });
    expect(squareArt(board, 'e2')).toBe('selected-light');
    expect(squareArt(board, 'b8')).toBe('last-dark');
    expect(squareArt(board, 'c6')).toBe('last-light');
    expect(squareArt(board, 'e8')).toBe('check');
  });
});

describe('pieces are always images', () => {
  const pieceImages = (container) =>
    [...container.querySelectorAll('img')].map((img) => img.getAttribute('src')).filter((src) => /pieces\//.test(src));

  test('all 12 files exist', () => {
    for (const colour of ['white', 'black'])
      for (const piece of ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'])
        expect(existsSync(`client/src/assets/pieces/${colour}-${piece}.png`)).toBe(true);
  });

  test('on the board', () => {
    const board = showBoard();
    expect(pieceImages(board)).toHaveLength(32);
    expect(new Set(pieceImages(board)).size).toBe(12);
    expect(board.querySelector('svg')).toBeNull();
  });

  test('in the promotion popup', () => {
    for (const color of ['w', 'b']) {
      const { container } = render(<PromotionPicker color={color} />);
      expect(pieceImages(container)).toHaveLength(4);
      cleanup();
    }
  });

  test('in the Game Tracker', () => {
    const captures = { 1: [{ type: 'p', color: 'b' }], 2: [{ type: 'n', color: 'w' }] };
    const { container } = render(
      <GameTracker phase="draw" current={1} colors={{ 1: 'w', 2: 'b' }} cardsLeft={70} captures={captures} log={[]} />,
    );
    expect(pieceImages(container)).toHaveLength(2);
  });

  test('no chess text symbols in the code', () => {
    const files = readdirSync('client/src', { recursive: true }).filter((f) => /\.(jsx?|css)$/.test(f));
    expect(files.length).toBeGreaterThan(20);
    for (const file of files) expect(read(`client/src/${file}`), file).not.toMatch(/[\u2654-\u265F]/);
  });
});
