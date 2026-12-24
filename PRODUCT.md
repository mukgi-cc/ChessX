# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two friends who already know chess. They play each other on one shared device, or from two browsers using an invite link or room code.

## Product Purpose

ChessX is a two-player chess game whose turns are driven by a blind card draw. It exists so those two friends can play that game together in a browser. A finished game, local or in a shared room, is the result that matters. Public hosting on Render is planned and not set up yet.

## Positioning

Turns are not one chess move each. A blind draw from a fixed deck grants 1, 2, or 3 legal moves, Skip (the other player loses their next turn), or Reverse (the players swap colours and the board turns over, each keeping their own time; at most 3 per match). Rock-paper-scissors decides who is White, and a tie is replayed. Card colour is visual only. There is no hand and no Wild. A normal chess site cannot copy that turn structure.

## Operating Context

Played in a browser on a computer or a phone. Local play needs no server. Online, one player creates a lobby and shares a short code or link; the other joins. The server holds the game and checks every draw and move. The planned public host is one Render web service.

## Capabilities and Constraints

- The rules in `docs/game-rules.md` stay, including the 5-minute clock, check ending the turn, checkmate, stalemate, two kings left as a draw, timeout, no undo, and a blind draw.
- Online play is a room code or invite link. The server checks every draw and move. Accounts are off for now. Matchmaking is undecided.
- Stack: plain JavaScript (no TypeScript), React, Vite, Tailwind, one root `package.json`. Online play uses Socket.io. Render is the later host.
- `docs/Feedback.txt` (sounds, a turn blink, the Skip card, white pieces on some phones, reverse animation, last-move preview, a possible extra timer) is a wish list, not committed scope.

## Evidence on Hand

- Rules, plan, and status: `docs/game-rules.md`, `docs/plan.md`, `docs/todo.md`, `README.md`.
- Wish list, not scope: `docs/Feedback.txt`.
- Playable screens: main menu, lobby, rock-paper-scissors, game, and end (`client/src/screens/`). Local dev is `npm run dev` (site on port 5173, game server on port 3001).
- `docs/todo.md`: online play works locally; the Render service is not created; the dedicated end screen and mobile polish are still open. Piece and card art from Figma is not in the app yet.
- No testimonials, pricing, press, or usage numbers. Do not invent them.

## Product Principles

- Two friends who already play chess, on one device or a link.
- The written rules decide the turn: the card, then legal chess.
- Online play is a room you invite someone into. Accounts stay off for now.
- One small browser app, with Render as the later host.
