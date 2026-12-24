# ChessX game rules

ChessX is chess with Uno cards: each turn, the card you draw decides how many moves you make.

The rules are coded in `shared/game/turnManager.js` (turns) and `shared/cards/deck.js` (the deck).

## Who goes first

Rock-paper-scissors (`shared/game/rps.js`). A tie is played again. The winner plays White and goes first.

## The deck

72 cards: each of four colours (red, yellow, green, blue) has six 1s, six 2s,
three Skips, two 3s and one Reverse. So 1 and 2 are the most common draws (about
1 in 3 each), Skip about 1 in 6, 3 about 1 in 9, and Reverse is the rarest (about
1 in 18). No Draw Two, no Wild. The deck is shuffled at the
start; when it runs out, the used cards are shuffled to make a new deck.
At most **3 Reverse cards** can be drawn per match (`MAX_REVERSES_PER_MATCH` in
`shared/cards/deck.js`), counted for both players together and through reshuffles.
After the third, any Reverse left is taken out of the deck. A new match or rematch
starts the count again.
The number of copies of each card is set in `CARDS_PER_COLOUR` in `shared/cards/deck.js`.

## A turn

1. Draw a card (tap the deck to the left of the board).
2. Do what it says:
   - **1, 2 or 3:** make that many chess moves in a row.
   - **Reverse:** the players swap sides (White becomes Black and Black becomes White)
     and the board turns over with a half-turn spin. Then it's the other player's turn.
     A Reverse is the only thing that turns the board: there is no Flip board button.
   - **Skip:** the other player loses their next turn, so you draw again straight away.
3. Then it's the other player's turn (except after a Skip).

During your moves:

- Only normal legal chess moves are allowed, so you can never leave your own king in check.
- If one of your moves puts the other king in **check**, your turn ends straight away,
  even if you had moves left. So a king can never be captured.
- If you can't move any more, your turn ends.

## Chess clock

Each player has **5 minutes** for the whole game (`CLOCK_MS` in `shared/constants.js`).

- Only the clock of the player whose turn it is runs. It runs while they draw a card
  and while they make every move the card gives them.
- When their turn ends, their clock stops and the other player's clock starts.
- After a Skip the same player goes again, so their clock just keeps running.
- Reverse swaps colours, but each player keeps their own clock: the time belongs to the
  person, not the colour. The clock bars show the person first and stay on their side,
  and a short message on the board says so after each Reverse.
- Online, the server keeps the time, so a slow connection or a closed tab doesn't stop
  the clock.

### Sounds

- A two-note chime when a turn starts. A Skip gives the same player another draw, so it
  doesn't chime. Online you only hear your own turns.
- A soft sound when the running clock passes 1:00 (once) and 0:30 (twice).
- A beep every second for the last 10 seconds, higher and sharper for the last 3.
  Online you only hear your own countdown.
- The speaker button next to the status bar turns sounds off and on, and is remembered on that device.

## How the game ends

Checked after every move:

- **Checkmate:** the player who gives checkmate wins, even in the middle of a turn.
- **Stalemate:** if the player whose turn it is has no legal move and isn't in check, it's a draw.
- **Only kings left:** if a capture leaves just the two kings on the board, it's a draw.
- **Out of time:** if a player's clock reaches 0:00, they lose and the other player wins.

## MVP choices (can be changed later)

These weren't in the original plan, so the MVP picks one answer for each:

- Skip = the other player loses their next turn (the player who drew it goes again).
- Giving check ends your turn.
- Reverse gives no moves; the turn passes after the swap.
- Card colour is only for looks.
- The deck is a blind draw: no hand of cards to choose from.
- Rock-paper-scissors tie: play again.
- No undo.

## Still open

- Online play: accounts and matchmaking, or a room link?
