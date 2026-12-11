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
- [ ] End screen with rematch

## 5. Online play (Socket.io) – not started

- [ ] Start by reading `docs/multiplayer-risks.md` and build its safeguards as part of this step
- [ ] Move game state to a Socket.io server, rooms via a link, lobby screen
- [ ] Hosting on Render

## 6. Polish – not started

- [ ] Mobile polish and a two-device test
- [ ] Piece and card artwork from Figma (`client/src/assets/`)
