---
name: ChessX
description: Two-player chess where a blind card draw decides each turn, in a purple vibranium night theme.
colors:
  ink: "#07040d"
  panel: "#120a1f"
  panel-deep: "#0b0712"
  surface: "rgb(255 255 255 / 0.04)"
  accent: "#8b5cf6"
  accent-light: "#9b5cff"
  accent-dark: "#6d28d9"
  accent-soft: "#c9b3ff"
  glow: "rgb(139 92 246 / 0.35)"
  line: "rgb(139 92 246 / 0.3)"
  text: "#f5f0ff"
  text-accent: "#e9ddff"
  text-muted: "#a99bc6"
  danger: "#e5484d"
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
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(2.6rem, 12vw, 3.6rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.18em"
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 900
    letterSpacing: "0.1em"
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 900
    letterSpacing: "0.12em"
  status:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  clock:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.5rem"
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
  panel: "16px"
  card: "12px"
  control: "10px"
  board-inner: "8px"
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
  hand: "160px"
components:
  button-primary:
    backgroundColor: "{colors.accent-light}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "{spacing.control-height}"
  button-secondary:
    backgroundColor: "rgb(0 0 0 / 0.3)"
    textColor: "{colors.text-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "{spacing.control-height}"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
  panel-section:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  status-bar:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.status}"
    rounded: "{rounded.control}"
    padding: "8px 20px"
  status-bar-check:
    backgroundColor: "rgb(229 72 77 / 0.15)"
    textColor: "{colors.text}"
  clock-running:
    backgroundColor: "{colors.accent-light}"
    textColor: "#ffffff"
    typography: "{typography.clock}"
    rounded: "{rounded.control}"
    height: "48px"
  clock-paused:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    typography: "{typography.clock}"
    rounded: "{rounded.control}"
    height: "48px"
  play-card:
    backgroundColor: "{colors.vibranium-deep}"
    rounded: "{rounded.card}"
    width: "{spacing.card-width}"
    height: "{spacing.card-height}"
  rps-hand-tile:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    size: "{spacing.hand}"
  room-code:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.code}"
    rounded: "{rounded.control}"
    padding: "16px"
---

# Design System: ChessX

## Overview

**Creative North Star: "The Vibranium Card Table"**

ChessX is a late-night game table lit from below: near-black purple surfaces, a single violet accent that glows rather than shines, and a chessboard and deck that sit on it like physical objects. Everything that is not the board or the cards is a glowing purple-edged panel on an ink background, so the eye goes straight to the two things that decide a turn: the card you drew and the squares you can move to.

The one deliberate break from purple is gold. Selection and last-move highlights on the board are gold because it sits opposite violet on the colour wheel, so a highlight never fights the UI around it. The card faces carry four saturated suit colours (red, yellow, green, blue) inside a purple vibranium frame; the colour is decoration only and has no rule meaning. Pieces stay neutral white and near-black with a thin contrasting outline, so they never melt into a purple square.

The system was taken from a Figma main-menu card (page "Purple Vibranium Theme") and is kept in one place: the `@theme` block in `client/src/index.css`. JavaScript and SVG art read the same values through `var(--color-…)`, except the card art palette, which lives in `client/src/config/sprites.js` because it is drawn as SVG.

**Key Characteristics:**
- Dark-only: ink background with a soft violet radial wash from the top; `color-scheme: dark` and the `darkreader-lock` tag stop browsers and Dark Reader from recolouring it.
- One accent hue (violet 8b5cf6 family) used for borders, glows, primary buttons and emphasised text.
- Gold board highlights, red for check, emerald dot for the running clock: the only non-purple signals.
- Heavy uppercase, widely tracked headings with a white-to-lavender gradient and glow.
- Soft glows instead of drop shadows; glows are reduced on phones for drawing speed.
- Pieces and board squares are always images, so phones can't swap them for emoji and dark-mode extensions can't recolour them. Cards and hands are drawn until image files are dropped into `client/src/assets/`.

## Colors

A single violet accent on near-black purple, with gold for board highlights and four suit colours confined to the cards.

### Primary
- **Vibranium Violet** (#8b5cf6): borders of every panel and outlined button, focus rings, scrollbar thumb, legal-move emphasis on hover.
- **Primary Gradient** (#9b5cff → #6d28d9, left to right): the filled primary button, the running clock and the game-over status bar.
- **Lavender Glow Text** (#c9b3ff): player names, "Tap to draw", moves left, the bottom of the title gradient, focus outlines.
- **Violet Haze** (rgb(139 92 246 / 0.35)): every glow, and the radial light rising from the bottom of panels.

### Secondary
- **Board Lilac** (#d6c8f5) and **Board Amethyst** (#5f45a0): the light and dark squares. Coordinates on each square use the opposite square colour.
- **Selection Gold** (#f3d36b light / #e2bd4f dark): the selected square.
- **Last-Move Brass** (#e8deb0 light / #9c8650 dark): the two squares of the previous move.
- **Move Hint Shadow** (rgb(27 16 48 / 0.35)): dots on empty legal squares, rings on capturable pieces.

### Tertiary
- **Card Suits** (red #D72600, yellow #ECD407, green #379711, blue #0956BF): card faces and the mini cards in the turn list only.
- **Vibranium Card Metal** (deep #14032b, mid #3b0a7a, bright #7c3aed, glow #c084fc, shine #f3e8ff): the card body gradient, the metallic edge, the oval and the card-back X.

### Neutral
- **Ink** (#07040d): page background.
- **Panel Plum** (#120a1f → #0b0712, top to bottom): panel fill.
- **Surface Veil** (rgb(255 255 255 / 0.04)): boxes inside panels, paused clocks, inputs.
- **Divider Line** (rgb(139 92 246 / 0.3)): inner borders and dividers.
- **Moon Text** (#f5f0ff): main text, top of the title gradient. **Lilac Text** (#e9ddff): secondary-button text and move lists. **Dusk Text** (#a99bc6): hints, labels, inactive states.
- **Check Red** (#e5484d): the king's square in check, error borders, the check status bar at 15% fill.

### Named Rules
**The One Theme Rule.** Every UI colour is a `--color-*` variable in the `@theme` block of `client/src/index.css`; components never hard-code a hex that already has a token.
**The Gold Opposite Rule.** Board highlights are gold, never purple, so they read instantly against a purple board and a purple UI.
**The Suits Stay On Cards Rule.** Red, yellow, green and blue appear only on card art; they carry no game meaning and never colour UI chrome.

## Typography

**Display / Body Font:** the device's own system sans (ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto): San Francisco on Apple devices, Segoe UI on Windows, Roboto on Android. Its neutral, sturdy shapes carry the heavy uppercase headings. `--font-sans` in `index.css` lists Inter first, but Inter is not loaded, so players never see it; loading Inter is a possible later upgrade, not part of the current design. **Mono:** the platform monospace, used for room codes and move lists. **Card Glyph:** Arial Black, for the big numbers and symbols drawn on cards.

### Hierarchy
- **Display** (900, clamp(2.6rem, 12vw, 3.6rem), line-height 1, tracking 0.18em, uppercase, gradient + glow): the CHESSX wordmark on the main menu; 1.5–1.875rem in the page header.
- **Headline** (900, 1.5rem phone / 1.875rem desktop, tracking 0.1em, uppercase, gradient): screen titles such as "Who goes first?" and "Create Lobby".
- **Title** (900, 1.125rem, tracking 0.12em, uppercase, gradient): panel headings such as "Game Tracker" and "Promote to".
- **Status** (600, 1rem phone / 1.125rem desktop): the status bar above the board.
- **Body** (400–600, 1rem; 0.875rem inside the tracker): instructions and turn notes.
- **Label** (600–700, 0.875rem; 0.75rem on phones): card captions, button text (menu buttons 1.125rem).
- **Clock** (700, 1.25rem phone / 1.5rem desktop, tabular numerals): clock time.
- **Code** (mono 900, clamp(2rem, 10vw, 2.75rem), tracking 0.3em): the room code and its input.

## Layout

A single centred column (`flex-col items-center`, 16px page padding, 16px gap) holding the header, the status bar, the play row and the action buttons. Spacing follows Tailwind's 4px grid; observed gaps are 8, 12, 16 and 24px, with 40px inside the main menu card.

**PC (1024px and up):** one row, never wrapping: the card column (deck above, drawn card below), then the board column (opponent clock, board, your clock), then the Game Tracker (280px wide, stretched to the board column's height). The board is at most 640px (8 × 80px squares) and also capped by viewport height: `min(92vw, 640px, max(280px, 100dvh − 22rem))`.

**Phones and tablets (below 1024px):** one centred column: the opponent's clock, the board, your clock, then the deck and the drawn card side by side with their captions beside them. The board is as wide as the screen minus 8px each side: `min(100%, 640px, max(280px, 100dvh − 18rem))`. From 640px wide (tablets) the height cap is `86.5dvh − 15rem` instead, so the whole deck shows without scrolling. Cards are `min(120px, 20vw, max(56px, 9dvh))` wide, so the deck fits under the board on a 360×640 phone. The sound button (top left) and the menu button (top right) are 44px squares on the title's line. Clocks leave out the "running/paused" word. The Game Tracker is hidden until the menu button opens it over the game, on ink at 75%; the same button (now a cross), a tap outside or Escape closes it.

**Phone details (below 640px):** clocks shrink to 40px tall. Action buttons sit side by side at `min(10rem, (100vw − 3rem) / 2)`. Menu, lobby and RPS cards are `min(400–440px, 92vw)` wide.

The board is a size container: squares, pieces, coordinates and move hints are sized in `cqw`, and the grid uses `repeat(8, minmax(0, 1fr))` on both axes so nothing can stretch a row or column.

## Elevation & Depth

Depth comes from light, not shadow: panels glow violet and fade from plum to near-black, and the page has a soft violet wash from the top. There are no grey drop shadows except a small `shadow-lg` under each playing card so it reads as an object on the table.

**Shadow Vocabulary:**
- `0 0 40px 4px rgb(139 92 246 / 0.35)` (glow): every `.panel`. Phones: `0 0 14px`.
- `0 0 22px rgb(139 92 246 / 0.35)` (glow-sm): primary buttons, focused inputs, the waiting dot. Removed from buttons on phones.
- `0 0 18px rgb(139 92 246 / 0.45)`: secondary-button hover.
- `0 0 26px 8px rgb(192 132 252 / 0.85)`, pulsed 1.6s: the deck's "tap to draw" glow (opacity animated, not the shadow). Phones: `0 0 14px 4px`.
- `0 0 28px rgb(139 92 246 / 0.55)`: the chosen RPS hand.
- `drop-shadow(0 0 14px …glow)`: gradient titles (off on phones).

### Named Rules
**The Lit-From-Within Rule.** Raise things with violet glow and tonal gradient, never with dark offset shadows.
**The Phone Diet Rule.** Below 640px every large glow, blur and SVG filter is shrunk or removed, because those are the slowest things for a phone to draw.

## Shapes

Gently rounded, never pill-shaped except dots: panels 16px, cards 12px (card art inner frame 10px, suit field 7px), buttons, clocks, status bar and inner sections 10px, the board's inner square 8px, the RPS hand tile 16px. Borders are always 1px violet (#8b5cf6) on panels and outlined buttons, 1px divider violet inside panels, 2px violet on a selected hand. Card art has a 3px metallic gradient edge and a diagonal gloss sweep. Move hints and status dots are the only circles.

## Components

**Buttons.** Bold, glowing, thumb-sized. Height 48px (58px on the main menu), 24px side padding, 10px corners, weight 700. *Primary:* left-to-right violet gradient, white text, small glow; hover brightens 10%. *Secondary:* 30% black fill, 1px violet border, lilac text; hover adds a violet glow. All: press scales to 0.98, disabled drops to 40% opacity, focus shows a 2px lavender outline offset 2px. Two-step confirm for destructive actions (Resign → "Sure? Resign" switches secondary to primary).

**Panel.** The signature surface: plum-to-black gradient, violet light rising from the bottom edge, 1px violet border, 16px corners, violet glow. Used for the main menu, lobby, RPS, the board frame, the tracker, promotion and room-closed dialogs.

**Panel Section.** A quiet box inside a panel: 4% white veil, 1px divider border, 10px corners. Error variant swaps the border to check red.

**Status Bar.** The sentence above the board. Plum fill with 50% violet border; check: red border, 15% red fill; game over: primary gradient, bold white text. The current player's name is lavender.

**Chess Clock.** One bar per player, as wide as the board, above and below it. Running: primary gradient, white text, glowing emerald dot. Paused: surface veil, muted text, ❚❚ mark, 70% opacity. The person's name comes first in bold, with "plays White/Black" small beside it: the time belongs to the person, not the colour. Time is right-aligned in tabular numerals.

**Board.** 8×8 grid inside a panel frame (6px padding phone, 8px desktop). Lilac and amethyst squares; gold for selection, brass for last move, red for check. Each square is a plain-colour PNG from `client/src/assets/board/` that fills its cell; the PNGs must match the `--color-board-*` values. Coordinates are bold, 2.2cqw, in the opposite square colour. Legal empty squares get a one-third dot; captures get a ring. On Reverse the board turns half a turn over 1s (shrinking to 72% at the midpoint) while pieces counter-rotate and coordinates fade; reduced motion flips instantly. A plum note with a violet border ("Colours swapped / Each player keeps their own time") fades in and out over the middle of the board for 3.5s.

**Sound Button.** A 48px square secondary button to the right of the status bar (44px in the top left corner below 1024px) with a line-drawn speaker: waves when on, a cross and muted lilac when off.

**Menu Button.** Below 1024px only: a 44px square secondary button in the top right corner. Three lines when the Game Tracker is closed, a cross when it is open.

**Playing Card.** The signature object: 120×180 (2:3), 12px corners (7px below 1024px, where it is smaller). Drawn as SVG until art exists: a deep-to-mid vibranium gradient body, metallic edge, gloss sweep, a tilted (28°) glowing oval, and the value in Arial Black, big in the middle and small in two opposite corners. The back shows a big white X. The deck lifts 4px on hover and pulses its glow when it is your draw; a newly drawn card flips in over 0.35s. Captions underneath: "Tap to draw" (lavender) / "Deck" (muted), "N moves left" / "Last card".

**Game Tracker.** A panel titled with a gradient heading: whose turn and deck count, captured pieces per player (24px pieces on light lilac tiles, so black ones show on the dark panel), and a scrolling turn list. Each turn row is a panel section with a number, a 20×28 mini card (suit colour, 2px vibranium border), who drew what, and moves in mono lilac. Shows the last 20 turns with a "Show all" link.

**RPS Hand Tile.** A 160px square (at most 28vw) panel-plum tile with 16px corners and a 1px divider border, holding an outlined lavender hand on near-black fill. Hover: violet border and glow; selected: 2px violet border, stronger glow. The two result hands mirror to face each other.

**Room Code.** Mono 900, tracking 0.3em, in a panel section; the join input matches it and gains a violet border and glow on focus.

**Overlays.** The Game Tracker (below 1024px), the promotion picker and room-closed dialog dim the screen with ink at 75–80% (room-closed adds a small blur). The pass-device screen covers everything with ink and the page's violet wash.

## Do's and Don'ts

### Do:
- **Do** take every colour from the `@theme` block in `client/src/index.css` (`bg-panel`, `text-accent-soft`, `border-line`, `var(--color-…)`).
- **Do** build screens from `.panel`, `.panel-section`, `.title-gradient`, `.btn`, `.btn-primary` and `.btn-secondary` instead of styling each screen.
- **Do** keep one primary button per screen and make everything else secondary.
- **Do** use gold (#f3d36b / #e2bd4f) for board selection and brass for the last move.
- **Do** size anything inside the board in `cqw` and keep the grid at `repeat(8, minmax(0, 1fr))`.
- **Do** shrink glows and drop filters below 640px, and honour `prefers-reduced-motion`.
- **Do** keep controls at least 48px tall (44px for the phone corner buttons, 40px for small dialog buttons).

### Don't:
- **Don't** add a second accent hue to UI chrome; violet is the only accent.
- **Don't** use card suit colours (red, yellow, green, blue) outside card art, or give them rule meaning.
- **Don't** use grey or black offset drop shadows for elevation; glow instead.
- **Don't** colour pieces purple; the PNGs are white with a dark outline, and #1a1a1a.
- **Don't** add a light theme; the game is dark-only.
- **Don't** draw pieces as text symbols or board squares as CSS colours; use the PNGs.
- **Don't** animate `box-shadow` every frame; fade a pre-drawn glow's opacity, as `.deck-glow` does.
