# Bug log

Bugs found by running the tests, and how each was fixed. Newest first. All fixes are made on the
`new` branch, never directly on `main`.

Each entry uses this layout:

```
## YYYY-MM-DD: short name of the bug

- **Failing test:** test file and test name
- **What went wrong:** what happened, and what should have happened
- **Cause:** why it happened
- **Fix:** what changed, and in which files
- **Checked with:** the checks run after the fix, and their results
```

## Entries

## 2026-12-27: Emoji pawns and wrong board colours on an iPhone

- **Failing test:** none at the time. A player sent a screenshot. Now covered by `tests/client/colours.test.jsx`
- **What went wrong:** all the pawns were black emoji, Black's other pieces were white, and the board was dark grey and purple
- **Cause:** pieces were drawn as text symbols, which the iPhone swapped for emoji, and something on the
  phone (most likely a Safari dark-mode extension) rewrote the page's CSS colours
- **Fix:** pieces are only ever PNGs (`Piece.jsx`, `sprites.js`, `index.css`), board squares are PNGs too
  (`SquareArt.jsx`, `assets/board/`), and `index.html` has the `darkreader-lock` tag
- **Checked with:** `npm test`, lint and build, plus Safari's engine at iPhone sizes with Dark Reader running
