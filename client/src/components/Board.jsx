import { memo } from 'react';
import Piece from './Piece.jsx';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

// Square colours come from the theme in index.css (--color-board-*).
const LIGHT = 'var(--color-board-light)';
const DARK = 'var(--color-board-dark)';

// board: 8x8 array from the engine (row 0 = rank 8).
//
// Layout: the board sits in a purple panel frame. The inner box is always
// square (aspect-square) and is a size container, so everything inside is
// sized in cqw (1cqw = 1% of the board's width). The grid has 8 equal columns
// AND 8 equal rows with minmax(0, 1fr), so a piece or label can never stretch
// a row or column: every cell is exactly 1/8 x 1/8 of the board at any size.
//
// spinning: the board is turning over (see useBoardSpin in GameScreen). The
// whole board rotates half a turn while each piece turns the other way, so
// the pieces stay upright. When it ends, `flipped` changes and the board is
// drawn the new way round with no rotation: it looks exactly the same.
export default memo(function Board({
  board,
  flipped,
  spinning,
  selected,
  targets,
  lastMove,
  checkSquare,
  onSquareClick,
}) {
  const rows = flipped ? [...board].reverse().map((r) => [...r].reverse()) : board;

  return (
    <div className={`panel p-1.5 sm:p-2 ${spinning ? 'board-spinning pointer-events-none' : ''}`}>
      <div className="aspect-square w-full overflow-hidden rounded-lg [container-type:size]">
        <div className="grid h-full w-full grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-[repeat(8,minmax(0,1fr))]">
          {rows.flatMap((row, r) =>
            row.map((piece, c) => {
              const fileIdx = flipped ? 7 - c : c;
              const rank = flipped ? r + 1 : 8 - r;
              const square = `${FILES[fileIdx]}${rank}`;
              const dark = (fileIdx + rank) % 2 === 1; // a1 is dark, h1 is light
              const isTarget = targets.includes(square);
              const isLast = lastMove && (lastMove.from === square || lastMove.to === square);

              let background = dark ? DARK : LIGHT;
              if (isLast) background = `var(--color-board-last-${dark ? 'dark' : 'light'})`;
              if (selected === square) background = `var(--color-board-selected-${dark ? 'dark' : 'light'})`;
              if (checkSquare === square) background = 'var(--color-danger)';

              const labelColor = dark ? LIGHT : DARK;

              return (
                <button
                  key={square}
                  type="button"
                  data-square={square}
                  onClick={() => onSquareClick(square)}
                  aria-label={square}
                  style={{ background }}
                  className="relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden p-0 select-none"
                >
                  {piece && (
                    <span className="board-piece absolute inset-0">
                      <Piece piece={piece} />
                    </span>
                  )}

                  {isTarget &&
                    (piece ? (
                      <span className="pointer-events-none absolute inset-[0.4cqw] rounded-full border-[0.9cqw] border-board-target" />
                    ) : (
                      <span className="pointer-events-none absolute h-1/3 w-1/3 rounded-full bg-board-target" />
                    ))}

                  {c === 0 && (
                    <span
                      className="board-label pointer-events-none absolute top-[0.3cqw] left-[0.6cqw] text-[2.2cqw] font-bold"
                      style={{ color: labelColor }}
                    >
                      {rank}
                    </span>
                  )}
                  {r === 7 && (
                    <span
                      className="board-label pointer-events-none absolute right-[0.6cqw] bottom-[0.3cqw] text-[2.2cqw] font-bold"
                      style={{ color: labelColor }}
                    >
                      {FILES[fileIdx]}
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
});
