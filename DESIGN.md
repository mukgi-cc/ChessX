---
name: ChessX
description: Two-player chess where a blind card draw decides each turn, in flat board purples with one glowing deck.
colors:
  panel: "#0b0218"
  ink: "#14032b"
  surface: "#22103f"
  accent: "#8b5cf6"
  accent-soft: "#c9b3ff"
  line: "#2c1850"
  text: "#f5f0ff"
  text-muted: "#b5a8d1"
  danger: "#e5484d"
  danger-deep: "#b3262c"
  board-light: "#d6c8f5"
  board-dark: "#5f45a0"
  board-selected-light: "#f3d36b"
  board-selected-dark: "#e2bd4f"
  board-last-light: "#e8deb0"
  board-last-dark: "#9c8650"
  board-target: "rgb(27 16 48 / 0.35)"
  hand-fill: "#0d0616"
  vibranium-deep: "#14032b"
  vibranium-mid: "#3b0a7a"
  vibranium-bright: "#7c3aed"
  vibranium-glow: "#c084fc"
  vibranium-shine: "#f3e8ff"
  card-red: "#D72600"
  card-yellow: "#ECD407"
  card-green: "#379711"
  card-blue: "#0956BF"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, Barlow, sans-serif"
    fontSize: "clamp(5rem, 24vw, 7.5rem)"
    fontWeight: 800
    fontStyle: italic
    lineHeight: 0.85
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, Barlow, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 5rem)"
    fontWeight: 800
    fontStyle: italic
    lineHeight: 1
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, Barlow, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    fontStyle: italic
    lineHeight: 1
  status:
    fontFamily: "Barlow Condensed, Arial Narrow, Barlow, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  clock:
    fontFamily: "Barlow Condensed, Arial Narrow, Barlow, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 700
    fontFeature: "tnum"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "clamp(2rem, 10vw, 2.75rem)"
    fontWeight: 900
    letterSpacing: "0.3em"
  card-glyph:
    fontFamily: "Arial Black, Arial, sans-serif"
    fontSize: "56px"
    fontWeight: 900
rounded:
  card: "12px"
  panel: "10px"
  control: "6px"
  square: "4px"
spacing:
  page: "16px"
  gap-sm: "8px"
  gap-md: "12px"
  gap-lg: "24px"
  control-height: "48px"
  menu-control-height: "58px"
  square: "80px"
  board: "640px"
  tracker: "280px"
  card-width: "120px"
  card-height: "180px"
  hand: "240px"
components:
  button-primary:
    backgroundColor: "{colors.board-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "{spacing.control-height}"
  button-secondary:
    backgroundColor: "{colors.board-dark}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "{spacing.control-height}"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
  block-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.square}"
  status-check:
    backgroundColor: "{colors.danger-deep}"
    textColor: "{colors.text}"
    typography: "{typography.status}"
    rounded: "{rounded.square}"
  clock-running:
    backgroundColor: "{colors.board-light}"
    textColor: "{colors.ink}"
    typography: "{typography.clock}"
    rounded: "{rounded.square}"
    height: "48px"
  clock-paused:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    typography: "{typography.clock}"
    rounded: "{rounded.square}"
    height: "48px"
  play-card:
    backgroundColor: "{colors.vibranium-deep}"
    rounded: "{rounded.card}"
    width: "{spacing.card-width}"
    height: "{spacing.card-height}"
  rps-hand-tile:
    backgroundColor: "{colors.board-dark}"
    rounded: "{rounded.square}"
    size: "{spacing.hand}"
  room-code:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.code}"
    rounded: "{rounded.square}"
    padding: "16px"
---

# Design System: ChessX

## Overview

**Creative North Star: "The board is the brand"**

The interface is made of the same things as the game. Buttons, clocks and hand tiles are the two board colours, laid flat on deep purple. Titles are big, slanted capitals. The cards are the only shiny objects, and the deck is the only thing that glows, because drawing a card starts every turn.

All colours, fonts and corners are in the `@theme` block in `client/src/index.css`. The card art palette is in `client/src/config/sprites.js`, because cards are drawn as SVG.

**Key Characteristics:**
- Dark-only: flat deep purple; `color-scheme: dark` and the `darkreader-lock` tag stop browsers and Dark Reader from recolouring it.
- Light square = the main action or whoever's clock is running. Dark square = everything else you can press.
- Gold board highlights and red for check are the only signals that aren't purple.
- Pieces and board squares are always images, so phones can't swap them for emoji and dark-mode extensions can't recolour them.

## Colors

- **Ink** (#14032b): page background, and text on light purple. **Panel** (#0b0218): Game Tracker and popups. **Surface** (#22103f): paused clock, room code, messages. **Line** (#2c1850): dividers.
- **Board Lilac** (#d6c8f5): light squares, primary buttons, the running clock, the winning hand, the game-over headline.
- **Board Amethyst** (#5f45a0): dark squares, secondary buttons, hand tiles.
- **Accent** (#8b5cf6): hand-tile hover, waiting dot, scrollbar. **Lavender** (#c9b3ff): player names, "Tap to draw", focus outlines.
- **Moon Text** (#f5f0ff): main text. **Dusk Text** (#b5a8d1): hints and labels.
- **Selection Gold** (#f3d36b / #e2bd4f), **Last-Move Brass** (#e8deb0 / #9c8650), **Move Hint Shadow** (rgb(27 16 48 / 0.35)): board only.
- **Check Red** (#e5484d): the king's square in check and error borders. **Deep Red** (#b3262c): behind the white check headline.
- **Card Suits** (red #D72600, yellow #ECD407, green #379711, blue #0956BF): card art only. They have no rule meaning.

### Named Rules
**The One Theme Rule.** Every UI colour is a `--color-*` variable in `index.css`; components never hard-code a hex that has a token.
**The Gold Opposite Rule.** Board highlights are gold, never purple, so they read instantly.
**The Suits Stay On Cards Rule.** Red, yellow, green and blue appear only on card art.

## Typography

**Barlow Condensed** for titles, the turn headline and clocks. **Barlow** for everything else. Both come from the `@fontsource` packages and are served with the site, with no outside font service. Only the weights in use are loaded, in `client/src/main.jsx`. **Mono** (the device's own) is for room codes, **Arial Black** for card numbers.

- **Display** (800 italic capitals): CHESSX on the main menu, clamp(5rem, 24vw, 7.5rem) upright and up to 9.25rem on wide screens. In the page header it is 1.875–2.25rem.
- **Headline** (800 italic capitals, clamp(2.6rem, 7vw, 5rem)): "Who goes first?", "Create Lobby".
- **Title** (800 italic capitals, 1.5–1.6rem): "Game Tracker", "Promote to".
- **Status** (700 condensed, 1.375rem phone / 1.75rem from 640px): whose turn it is.
- **Clock** (700 condensed, 1.625rem / 1.9rem, tabular numerals).
- **Body** (400–600, 1rem; 0.875rem in the tracker) and **Label** (600–700, 0.75–1.125rem).

## Layout

**Main menu:** the board and a fan of cards are the picture (`MenuArt.jsx`, made from the real board, pieces and cards). Upright screens: picture on top, title and buttons at the bottom. Wide screens: title and buttons on the left, picture on the right, running off the edge.

**Rock-paper-scissors and lobby:** one centred column straight on the page, no box around it.

**PC (1024px and up):** one row, never wrapping: the card column (deck above, drawn card below), then the board column (opponent clock, board, your clock), then the Game Tracker (280px wide, stretched to the board column's height). The board is at most 640px (8 × 80px squares) and also capped by viewport height: `min(92vw, 640px, max(280px, 100dvh − 22rem))`.

**Phones and tablets (below 1024px):** one centred column: the opponent's clock, the board, your clock, then the deck and the drawn card side by side with their captions beside them. The board is as wide as the screen minus 8px each side: `min(100%, 640px, max(280px, 100dvh − 18rem))`. From 640px wide (tablets) the height cap is `86.5dvh − 15.75rem` instead, so the whole deck shows without scrolling. Cards are `min(120px, 20vw, max(56px, 9dvh))` wide, so the deck fits under the board on a 360×640 phone. The sound button (top left) and the menu button (top right) are 44px squares on the title's line. Clocks leave out the "running/paused" word. The Game Tracker is hidden until the menu button opens it over the game, on ink at 75%; the same button (now a cross), a tap outside or Escape closes it.

**Phone details (below 640px):** clocks shrink to 40px tall. Action buttons sit side by side at `min(10rem, (100vw − 3rem) / 2)`.

The board is a size container: coordinates and move hints are sized in `cqw`, and the grid uses `repeat(8, minmax(0, 1fr))` on both axes so nothing can stretch a row or column.

## Elevation & Depth

Flat. Colour blocks separate things, not shadows or outlines. The exceptions are the cards (a small shadow, because they are objects) and the deck's pulsing glow when it is your draw (its opacity is animated, not the shadow; smaller on phones).

**The One Glow Rule.** Only the deck glows. If something else needs attention, make it a light square.

## Shapes

Crisp corners: board, clocks and hand tiles 4px, buttons 6px, panels 10px, cards 12px. Only move hints and status dots are circles.

## Components

**Buttons.** 48px tall (58px and left-aligned on the main menu), 24px side padding, weight 700. *Primary:* light square, ink text, white on hover. *Secondary:* dark square, white text, slightly lighter on hover. Press scales to 0.98, disabled is 40% opacity, focus is a 2px lavender outline. Resign asks twice ("Sure? Resign" becomes primary).

**Panel** (`.panel`). A near-black sheet for the Game Tracker, promotion and room-closed popups. **Block** (`.block-surface`): a plain purple block for messages, the room code and its input; errors get a red border.

**Turn headline** (`StatusBar.jsx`). Plain text above the board, player name in lavender. Check: white on deep red. Game over: ink on light purple. The height stays the same, so the board doesn't move.

**Chess Clock.** One bar per player, as wide as the board. Running: light square, ink text, purple dot. Paused: surface purple, muted text, pause sign. The person's name comes first, with "plays White/Black" small beside it: the time belongs to the person, not the colour.

**Board.** No frame. Each square is a plain-colour PNG from `client/src/assets/board/`; the PNGs must match the `--color-board-*` values. Coordinates are bold, 2.2cqw, in the opposite square colour. Legal empty squares get a one-third dot; captures get a ring. On Reverse the board turns half a turn over 1s while pieces counter-rotate and coordinates fade; reduced motion flips instantly. A dark note ("Colours swapped / Each player keeps their own time") shows over the board for 3.5s.

**Sound Button.** A 48px square secondary button to the right of the status bar (44px in the top left corner below 1024px) with a line-drawn speaker: waves when on, a cross and muted lilac when off.

**Menu Button.** Below 1024px only: a 44px square secondary button in the top right corner. Three lines when the Game Tracker is closed, a cross when it is open.

**Playing Card.** The signature object: 120×180 (2:3), 12px corners (7px below 1024px, where it is smaller). Drawn as SVG until art exists: a deep-to-mid vibranium gradient body, metallic edge, gloss sweep, a tilted (28°) glowing oval, and the value in Arial Black, big in the middle and small in two opposite corners. The back shows a big white X. The deck lifts 4px on hover and pulses its glow when it is your draw; a newly drawn card flips in over 0.35s. Captions underneath: "Tap to draw" (lavender) / "Deck" (muted), "N moves left" / "Last card".

**Game Tracker.** Whose turn and deck count, captured pieces per player (24px pieces on light lilac tiles, so black ones show), and a scrolling turn list split by thin lines. Shows the last 20 turns with a "Show all" link.

**RPS Hand Tile.** A dark square, 240px (at most 28vw or 40% of the screen height), holding a white-outlined hand. Hover: accent purple. The winning hand sits on a light square. The two result hands mirror to face each other.

**Overlays.** The Game Tracker (below 1024px), promotion picker and room-closed popup dim the screen with ink at 75–80%. The pass-device screen covers everything with ink.

## Do's and Don'ts

### Do:
- **Do** take every colour from the `@theme` block in `client/src/index.css`.
- **Do** build screens from `.title`, `.btn`, `.btn-primary`, `.btn-secondary`, `.panel` and `.block-surface`.
- **Do** keep one main action per screen as the light square.
- **Do** size anything inside the board in `cqw` and keep the grid at `repeat(8, minmax(0, 1fr))`.
- **Do** honour `prefers-reduced-motion`.
- **Do** keep controls at least 48px tall (44px for the phone corner buttons, 40px for small dialog buttons).

### Don't:
- **Don't** bring back glowing borders, gradient text, gradient buttons or a box around a whole screen.
- **Don't** make anything but the deck glow.
- **Don't** use card suit colours outside card art, or give them rule meaning.
- **Don't** colour pieces purple; the PNGs are white with a dark outline, and #1a1a1a.
- **Don't** add a light theme; the game is dark-only.
- **Don't** draw pieces as text symbols or board squares as CSS colours; use the PNGs.
- **Don't** animate `box-shadow` every frame; fade a pre-drawn glow's opacity, as `.deck-glow` does.
