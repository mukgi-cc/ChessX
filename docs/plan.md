# ChessX project plan

Kept up to date with what's been decided. Full MVP rules: [game-rules.md](game-rules.md). Progress: [todo.md](todo.md).

## Goal

A multiplayer web game mixing chess with Uno cards. Each turn, a drawn card decides how many
moves you get, and special cards change the board.

## Tech

- JavaScript (no TypeScript)
- React + Vite + Tailwind CSS
- Works on PC and mobile
- Socket.io for two players online
- Hosted on Render

## Card rules

- **Number cards 1 to 3:** make that many moves.
- **Reverse:** the board flips and the players swap sides. Each keeps their own time. At most 3 per match.
- **Skip:** the other player loses their next turn, so the player who drew it goes again.
- Cards come in four colours: red, yellow, green and blue (colour is only for looks in the MVP).

The full MVP rules are in [game-rules.md](game-rules.md).

## Game flow

1. Rock-paper-scissors decides Player 1, who goes first. Ties are replayed.
2. Each turn: draw a card, make your move(s), check for checkmate, then stalemate.
3. Players alternate until the game ends.

## What we build

1. **Chess engine** – done (`shared/chess/engine.js`).
2. **Card system** – done, MVP (`shared/cards/deck.js`, card design in `client/src/components/CardArt.jsx`).
3. **Turn / game-state manager**, including rock-paper-scissors – done (`shared/game/turnManager.js`, `shared/game/rps.js`).
   End screens still to do.
4. **Multiplayer (Socket.io)**
   > ⚠️ Read [multiplayer-risks.md](multiplayer-risks.md) before starting this part.
   - The server is in charge (authoritative): it holds the real game.
   - Rooms joined with a short room code or an invite link.
   - The server checks every move and every card draw.
   - Disconnect and reconnect.
5. **Front end** – board, card area, Game Tracker, and the lobby, rock-paper-scissors, game and end screens.

## Build order

| #   | Step                                                                                                                                                                            | Status                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1   | Chess engine                                                                                                                                                                    | Done                   |
| 2   | Board on screen (React + Tailwind)                                                                                                                                              | Done                   |
| 3   | Card system and rules (MVP)                                                                                                                                                     | Done                   |
| 4   | Turns and game state, rock-paper-scissors, Game Tracker, end screen                                                                                                             | Done except end screen |
| 5   | Move game state to a Socket.io server and add rooms. Before starting this step, read [multiplayer-risks.md](multiplayer-risks.md) and build its safeguards as part of the step. | Done (not hosted yet)  |
| 6   | Mobile polish and a two-device test                                                                                                                                             | Not started            |

## Open questions

- Online play: accounts and matchmaking later? For now: a room code or invite link, no accounts.
- Card artwork (the pieces are in): when the Figma exports will be swapped in (see "How to swap in your own art" in the README).
