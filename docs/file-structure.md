# File structure

One `package.json` at the root. Website source in `client/`, game rules in `shared/`,
online server in `server/`.

```
ChessX/
├─ package.json              the only package.json: libraries + commands
├─ package-lock.json
├─ vite.config.js            website and build settings (root = client/, alias @shared)
├─ eslint.config.js          lint rules (npm run lint)
├─ .prettierrc               formatting rules (npm run format)
├─ .env.example              template for .env (secrets, never committed)
├─ render.yaml               Render hosting settings (one free web service)
├─ .gitignore
├─ README.md
├─ .cursor/rules/project.mdc rules for AI in Cursor
├─ .github/workflows/test.yml  runs lint, tests and build on GitHub
├─ docs/
│  ├─ plan.md                the project plan and build order
│  ├─ file-structure.md      this file
│  ├─ game-rules.md          how ChessX is played
│  ├─ todo.md                what's done and what's next
│  ├─ testing.md             how to run and write tests
│  ├─ bug-log.md             bugs the tests found, and how each was fixed
│  ├─ cleanup-log.md         unused code that was deleted, and repeats that were merged
│  └─ multiplayer-risks.md   checklist to follow when building online play
├─ shared/                   game rules – no React, no network; used by client AND server
│  ├─ index.js               everything is imported from here ('@shared')
│  ├─ constants.js           colours, start position, online event names
│  ├─ chess/engine.js        chess moves, check, mate, draws
│  ├─ cards/deck.js          the deck (66 cards, 6 of them Skips, at most 3 Reverses per match)
│  └─ game/
│     ├─ turnMachine.js      the states of a turn (draw, move, over) and what each allows
│     ├─ turnManager.js      turns: draw a card, make moves, Reverse, Skip, game end
│     └─ rps.js              rock-paper-scissors for who starts
├─ tests/                    automatic tests (npm test), never part of the website
│  ├─ helpers.js             gameWithCards(): a game where you choose the cards
│  ├─ shared/                tests of the game rules
│  ├─ server/                tests of the online match checks
│  └─ client/                tests of the screens
├─ server/                   online play (Node + Socket.IO)
│  ├─ index.js               starts the server (Express + Socket.IO, CORS, limits, shutdown)
│  ├─ rooms.js               create / join / rejoin / leave rooms, room codes, clean-up
│  └─ gameSession.js         one match: rock-paper-scissors, then the game; checks every move
└─ client/                   the website (React + Vite + Tailwind)
   ├─ index.html
   ├─ public/favicon.svg
   └─ src/
      ├─ main.jsx            starts React
      ├─ App.jsx             picks the screen
      ├─ index.css           colours, fonts, corners and shared styles
      ├─ screens/            one file per screen
      │  ├─ MainMenuScreen.jsx  first screen: Play Local, Create / Join Lobby
      │  ├─ LobbyScreen.jsx     online: room code + waiting, or type a code to join
      │  ├─ RpsScreen.jsx
      │  └─ GameScreen.jsx
      ├─ components/         pieces of a screen
      │  ├─ Board.jsx
      │  ├─ Piece.jsx
      │  ├─ SquareArt.jsx    the colour of a board square, as an image
      │  ├─ PromotionPicker.jsx
      │  ├─ StatusBar.jsx
      │  ├─ Card.jsx
      │  ├─ CardArt.jsx      the drawn vibranium purple card (until images are added)
      │  ├─ CardArea.jsx      deck + drawn card: left of the board, or under your timer on phones
      │  ├─ GameTracker.jsx   side panel: turn, deck, captures, every turn so far
      │  ├─ TrackerButton.jsx menu button that opens the Game Tracker on phones
      │  ├─ RpsHand.jsx
      │  ├─ SoundButton.jsx     sounds on / off
      │  ├─ MenuArt.jsx         main menu picture: the board and a fan of cards
      │  ├─ OnlineStatus.jsx    online: connection lost / opponent left messages
      │  └─ SpriteGallery.jsx   all sprites on one page (/?sprites)
      ├─ config/sprites.js   every piece, card and hand picture + its fallback
      ├─ hooks/useGame.js    game state for the game screen (local)
      ├─ hooks/useRps.js     rock-paper-scissors picks (hidden, then revealed) (local)
      ├─ hooks/useOnline.js  online room state from the server + actions (create, join, move…)
      ├─ hooks/useOnlineRps.js   online rock-paper-scissors, same shape as useRps
      ├─ hooks/useOnlineGame.js  online game, same shape as useGame
      ├─ hooks/useGameSounds.js   plays the sound for each draw, move, capture and castling
      ├─ hooks/useLowTimeSound.js ticking while your own clock is under one minute
      ├─ lib/socket.js       connection to the server
      ├─ lib/names.js        what players and colours are called on screen
      ├─ lib/rpsCountdown.js the "Rock… Paper… Scissors… Shoot!" words and timing
      ├─ lib/gameSounds.js   loads and plays the sound files + remembers mute
      └─ assets/
         ├─ pieces/          piece artwork
         ├─ board/           board square colours, one plain PNG each
         ├─ cards/           card artwork
         ├─ rps/             rock-paper-scissors hands
         └─ sfx/             sound files
```

## Where does new code go?

- A game rule (anything both players must agree on) → `shared/`.
- Something you see on screen → `client/src/components/` (part of a screen) or `client/src/screens/` (a whole screen).
- Online play → `server/`.
- Images → `client/src/assets/`.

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
