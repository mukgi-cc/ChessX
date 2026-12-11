# ChessX

Chess mixed with Uno. Work in progress.

## Play it

You need [Node.js](https://nodejs.org) (version 20 or newer).

```
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

Click a piece to see where it can go, then click a highlighted square to move it.

## Folders

Plan: [docs/plan.md](docs/plan.md). Folders: [docs/file-structure.md](docs/file-structure.md). Game rules: [docs/game-rules.md](docs/game-rules.md). Progress: [docs/todo.md](docs/todo.md).

## How to swap in your own art

Every piece, card and rock-paper-scissors hand is listed in
`client/src/config/sprites.js`. Until there's an image for one, a text
character is shown instead.

1. Export the image (png, svg, webp or jpg) with the right file name.
2. Drop it into the matching folder under `client/src/assets/`.
3. That's it: it's picked up automatically, no code change.

| What   | Folder                      | File names                                                                                                   | Design size |
| ------ | --------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------- |
| Pieces | `client/src/assets/pieces/` | `white-king`, `white-queen`, `white-rook`, `white-bishop`, `white-knight`, `white-pawn`, same with `black-…` | 80 × 80     |
| Cards  | `client/src/assets/cards/`  | `red-1`, `red-2`, `red-3`, `red-reverse`, `red-skip`, same for `yellow-…`, `green-…`, `blue-…`, plus `back`  | 120 × 180   |
| Hands  | `client/src/assets/rps/`    | `rock`, `paper`, `scissors`                                                                                  | 160 × 160   |

To check them all at once, open http://localhost:5173/?sprites. A ✓ next to a name means its image was found.

To change the size things are drawn at, edit the variables at the top of
`client/src/index.css`: `--square-size` (board squares, board = 8 squares),
`--piece-scale` (piece size within a square), `--card-width`, `--card-height`,
`--card-radius` and `--hand-size`. Everything still shrinks to fit on phones.

## Commands

- `npm run dev` starts the game at http://localhost:5173.
- `npm run build` builds the website into `dist/` for hosting.
- `npm run lint` checks the code for mistakes.
- `npm run format` tidies the code's formatting.
