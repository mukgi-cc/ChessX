# To do

Follows the build order in [plan.md](plan.md).

## 1. Chess engine – done

- [x] Chess engine (`shared/chess/engine.js`)

## 2. Board on screen – done

- [x] Playable board (React + Tailwind)
- [x] Board colours from Figma, board stays square on PC and phone
- [x] Project structure, lint, formatting, GitHub check workflow

## 3. Card system – done (MVP)

- [x] Card rules in `docs/game-rules.md`
- [x] Deck (`shared/cards/deck.js`)
- [x] Cards on screen, vibranium purple design (`CardArea.jsx`, `CardArt.jsx`)

## 4. Turns and game state – done except the end screen

- [x] Turns: cards decide moves (`shared/game/turnManager.js`)
- [x] Rock-paper-scissors screen (pass and play on one device)
- [x] Game Tracker side panel (`GameTracker.jsx`)
- [ ] End screen with rematch (online games have Rematch on the game screen)

## 5. Online play (Socket.io) – playable locally

- [x] Start by reading `docs/multiplayer-risks.md` and build its safeguards as part of this step
- [x] Socket.io server holds the game; rooms with a short code (and invite link); lobby screen
- [x] Online rock-paper-scissors with hidden picks, resign, rematch, reconnect after reload
- [x] Play from a second device on the same Wi-Fi
- [ ] Hosting on Render (`render.yaml` ready; create the service from the Render dashboard)

## Automatic tests

- [x] Vitest set up, first tests, and GitHub runs them on every push
- [ ] Tests for rooms (`server/rooms.js`) and the game screen

## 6. Polish – not started

- [ ] Mobile polish and a two-device test
- [x] New look: flat board colours, Barlow fonts, board-and-cards main menu (`DESIGN.md`)
- [x] Piece artwork: 12 PNGs matching the Figma piece sheet (`client/src/assets/pieces/`)
- [ ] Card artwork from Figma (`client/src/assets/cards/`)
