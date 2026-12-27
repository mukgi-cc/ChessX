# ChessX

Chess mixed with Uno. Work in progress.

## Play it

You need [Node.js](https://nodejs.org) (version 22.12 or newer).

```
npm install
npm run dev
```

This starts two things together:

- the **website** on http://localhost:5173 (port 5173)
- the **game server** for online play on http://localhost:3001 (port 3001)

Open http://localhost:5173 in your browser.

Click a piece to see where it can go, then click a highlighted square to move it.

### Play Local

Both players share one device (pass and play). No server needed.

### Play online (two devices or two browser windows)

1. Player 1 clicks **Create Lobby** and gets a 6-character room code (or **Copy link**).
2. Player 2 clicks **Join Lobby** and types the code (or opens the link).
3. Both pick rock, paper or scissors. Your pick stays hidden until both are in; a tie is played again.
   The winner plays White and goes first.
4. Play. The server checks every card draw and every move, so nobody can cheat. Each player sees the
   board from their own side. **Resign** (tap twice), **Rematch** when the game is over, **Leave** to quit.

If you reload the page or lose connection, you go straight back into your game. If a player stays away
for more than a minute, they lose the game.

To try it alone, open http://localhost:5173 in **two browser windows** (or a normal and a private window)
and play one side in each.

### From a phone or second computer on the same Wi-Fi

1. Run `npm run dev` on the laptop. The website prints its network address, for example:
   `Network: http://192.168.1.20:5173/`. That's the laptop's local IP. (On Windows you can also find it
   with `ipconfig`, under "Wi-Fi", "IPv4 Address".)
2. On the phone or other computer, open that address, e.g. `http://192.168.1.20:5173`.
   It finds the game server on the same IP (port 3001) by itself.
3. Create a lobby on one device and join it from the other.

If the other device can't connect, Windows Firewall is probably blocking Node.js: allow "Node.js
JavaScript Runtime" on **private** networks when Windows asks, or in Windows Security → Firewall &
network protection → Allow an app through firewall. Both devices must be on the same Wi-Fi (guest
networks often keep devices apart).

### Settings (optional)

Copy `.env.example` to `.env` to change the server port (`PORT`), which website addresses may connect
(`CLIENT_URL`), or where the website finds the server (`VITE_SERVER_URL`). Without a `.env` the defaults
above are used.

## Put it online (Render, free)

One free Render web service runs the game server and also hands out the website, so friends just open
one address. The settings are in `render.yaml`.

1. Push the code to GitHub (this repo).
2. Sign in at [render.com](https://render.com) (signing in with GitHub is easiest).
3. Click **New** → **Blueprint**, connect GitHub, pick the **ChessX** repo, and click **Apply**.
4. Wait for the first build (a few minutes). Render shows the address, e.g. `https://chessx.onrender.com`.
   Send that to your friends: one of you clicks **Create Lobby**, the other **Join Lobby**.

Nothing else to set: the website and the server share the same address, so `CLIENT_URL` and
`VITE_SERVER_URL` aren't needed on Render. Every push to `main` deploys again
once the automatic tests pass on GitHub.

Good to know about the free plan:

- After about 15 minutes with nobody on the site it goes to sleep. The next visit wakes it, which takes
  about a minute, so open the site yourself a minute before you play.
- Games are only kept in the server's memory. When it sleeps, restarts or deploys, games in progress
  end (players see "The server was updated, so this game ended").

To try the online version on your own computer first:

```
npm run build
npm start
```

Then open http://localhost:3001 in two windows.

## Folders

Plan: [docs/plan.md](docs/plan.md). Folders: [docs/file-structure.md](docs/file-structure.md). Game rules: [docs/game-rules.md](docs/game-rules.md). Progress: [docs/todo.md](docs/todo.md).

## How to swap in your own art

Every piece, card and rock-paper-scissors hand is listed in
`client/src/config/sprites.js`. The pieces must
always have an image. Until there's one for a card or hand, a drawn one is shown.

1. Export the image (png, svg, webp or jpg) with the right file name.
2. Drop it into the matching folder under `client/src/assets/`.
3. That's it: it's picked up automatically, no code change.

| What   | Folder                      | File names                                                                                                   | Design size |
| ------ | --------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------- |
| Pieces | `client/src/assets/pieces/` | `white-king`, `white-queen`, `white-rook`, `white-bishop`, `white-knight`, `white-pawn`, same with `black-…` | 512 × 512   |
| Cards  | `client/src/assets/cards/`  | `red-1`, `red-2`, `red-3`, `red-reverse`, `red-skip`, same for `yellow-…`, `green-…`, `blue-…`, plus `back`  | 120 × 180   |
| Hands  | `client/src/assets/rps/`    | `rock`, `paper`, `scissors`                                                                                  | 160 × 160   |

To check them all at once, open http://localhost:5173/?sprites. A ✓ next to a name means its image was found.

To change the size things are drawn at, edit the variables at the top of
`client/src/index.css`: `--square-size` (board squares, board = 8 squares),
`--piece-scale` (piece size within a square), `--card-width`, `--card-height`,
`--card-radius` and `--hand-size`. Everything still shrinks to fit on phones.

## Commands

- `npm run dev` starts the website (http://localhost:5173) and the game server (http://localhost:3001) together.
- `npm run dev:client` starts only the website; `npm run dev:server` only the game server (restarts when you save).
- `npm start` runs the game server without auto-restart; after `npm run build` it also serves the website (this is what Render runs).
- `npm run build` builds the website into `dist/` for hosting.
- `npm test` runs the automatic tests once; `npm run test:watch` runs them again each time you save. Guide: [docs/testing.md](docs/testing.md).
- `npm run lint` checks the code for mistakes.
- `npm run format` tidies the code's formatting.
