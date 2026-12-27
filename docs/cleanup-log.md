# Clean-up log

What was deleted or merged, and why. Before each deletion, the whole project was searched to make sure
nothing used it.

The old code isn't copied here because Git keeps it. To see any of these files as they were before the
clean-up, use the commit just before it, `f9909f0`. For example:

```
git show f9909f0:shared/chess/engine.js
```

## 2026-12-27

### Files deleted

| File                                | Why                                                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `client/src/screens/EndScreen.jsx`  | An empty screen that nothing opened. The real end screen is still on the list in `todo.md`.                    |
| `tailwind.config.js`                | An empty settings file. The colours and sizes are in `client/src/index.css`, and the line loading it went too. |
| `client/src/assets/pieces/.gitkeep` | Only kept the folder from being empty. It now holds the 12 piece images.                                       |

### Code deleted

| Code                                                                                                                   | Was in                                                        | What it did                                                                           |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Text-symbol pieces: `PIECE_GLYPHS`, the SVG drawing, `.piece-white`, `.piece-black` and four `--color-piece-*` colours | `sprites.js`, `Piece.jsx`, `index.css`                        | Drew pieces as text when an image was missing. iPhones turned them into emoji.        |
| `MENU`                                                                                                                 | `client/src/config/sprites.js`                                | A second list of the menu colours                                                     |
| `undo()`                                                                                                               | `shared/chess/engine.js`                                      | Took back a move. The game has no undo.                                               |
| `targets()`                                                                                                            | `shared/chess/engine.js`                                      | Listed where a piece can go. The game uses the one in `turnManager.js`.               |
| `status()`, `isStalemate()`                                                                                            | `shared/chess/engine.js`                                      | Summed up the game. `turnManager.js` does its own checkmate and stalemate checks.     |
| `isInsufficientMaterial()`, `isThreefoldRepetition()`, `isFiftyMoveDraw()`                                             | `shared/chess/engine.js`                                      | Extra chess draw rules that were never switched on in ChessX                          |
| `_positions`, `_countPosition()`, `positionKey()`                                                                      | `shared/chess/engine.js`                                      | Counted positions, only for `undo()` and the repetition rule                          |
| `playerOf()`                                                                                                           | `shared/game/turnManager.js`                                  | Found the player with a colour                                                        |
| `lastEvent`                                                                                                            | `turnManager.js`, `server/gameSession.js`, `useOnlineGame.js` | A sentence about the last event, never shown. The Game Tracker uses the turn's notes. |
| `myTurn`                                                                                                               | `client/src/hooks/useOnlineGame.js`                           | Said if it was your turn, never read                                                  |
| `selected` option                                                                                                      | `client/src/components/Card.jsx`                              | Lifted and outlined a card, never used                                                |
| `black` value                                                                                                          | `client/src/screens/RpsScreen.jsx`                            | Told the game who plays Black. The game works it out from `white`.                    |

### Repeated code merged

| Repeated code                                    | Was in                                                                            | Now in                                      |
| ------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------- |
| "Rock… Paper… Scissors… Shoot!" words and timing | `useRps.js`, `useOnlineRps.js`                                                    | `client/src/lib/rpsCountdown.js`            |
| The names White and Black                        | `ChessClock.jsx`, `GameTracker.jsx`, `StatusBar.jsx`                              | `COLOUR_NAMES` in `client/src/lib/names.js` |
| "You", "Opponent" and "Player 1"                 | `ChessClock.jsx`, `StatusBar.jsx`, `RpsScreen.jsx`                                | `playerName()` in `client/src/lib/names.js` |
| Finding the king that's in check                 | `useGame.js`, `useOnlineGame.js`                                                  | `checkedKing()` in `shared/chess/engine.js` |
| Working out the other player                     | `turnManager.js`, `gameSession.js`, `rooms.js`, `GameScreen.jsx`, `RpsScreen.jsx` | `otherPlayer()` in `shared/constants.js`    |

### Looked at and kept

- `client/public/favicon.svg`: the browser tab icon, and the only SVG file in the project.
- The SVG drawings in the code: cards, hands, and the sound and menu buttons.
- `.gitkeep` in `assets/cards/` and `assets/rps/`: those folders are still empty.
- All sounds, board images and installed packages.
