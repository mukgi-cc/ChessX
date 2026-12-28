import { useEffect, useState } from 'react';
import useGame from '../hooks/useGame.js';
import useOnlineGame from '../hooks/useOnlineGame.js';
import useOnline from '../hooks/useOnline.js';
import useGameSounds from '../hooks/useGameSounds.js';
import useLowTimeSound from '../hooks/useLowTimeSound.js';
import Board from '../components/Board.jsx';
import StatusBar from '../components/StatusBar.jsx';
import PromotionPicker from '../components/PromotionPicker.jsx';
import CardArea from '../components/CardArea.jsx';
import GameTracker from '../components/GameTracker.jsx';
import ChessClock from '../components/ChessClock.jsx';
import SoundButton from '../components/SoundButton.jsx';
import TrackerButton from '../components/TrackerButton.jsx';
import { CARD_TYPES, otherPlayer } from '@shared';

// How long the board takes to turn over (the CSS animation in index.css).
const BOARD_SPIN_MS = 1000;

// The board only turns over when a Reverse swaps the players' colours.
// Keep showing it the old way round for BOARD_SPIN_MS while it spins, then
// switch. People who ask their device for less motion get an instant flip.
function useBoardSpin(flipped) {
  const [shown, setShown] = useState(flipped);
  const spinning = shown !== flipped;
  useEffect(() => {
    if (!spinning) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setShown(flipped), reduce ? 0 : BOARD_SPIN_MS);
    return () => clearTimeout(timer);
  }, [spinning, flipped]);
  return { shownFlipped: shown, spinning };
}

// The buttons fit side by side even on a phone.
const btn = 'btn w-[min(10rem,calc((100vw-3rem)/2))] px-2';

// Phones and tablets: the sound and menu buttons sit in the top corners, on
// the same line as the title, so the bar with whose turn it is gets the full width.
const corner = 'max-lg:top-2 max-lg:min-h-11 max-lg:w-11';

// The main game: status, cards, board, Game Tracker and controls.
// Local: `white` says which player (1 or 2) won rock-paper-scissors and starts as White.
// Online (`online`): the game comes from the server.
export default function GameScreen(props) {
  return props.online ? <OnlineGame {...props} /> : <LocalGame {...props} />;
}

function LocalGame({ goTo, white = 1 }) {
  const game = useGame({ white });
  return (
    <GameView game={game}>
      <button type="button" className={`${btn} btn-primary`} onClick={() => goTo('rps')}>
        New game
      </button>
      <button type="button" className={`${btn} btn-secondary`} onClick={() => goTo('menu')}>
        Main menu
      </button>
    </GameView>
  );
}

function OnlineGame({ goTo }) {
  const { room } = useOnline();
  const game = useOnlineGame();
  const [confirmResign, setConfirmResign] = useState(false);

  // Both players asked for a rematch: back to rock-paper-scissors.
  const stage = room?.stage;
  useEffect(() => {
    if (stage === 'rps') goTo('rps', { online: true });
  }, [stage, goTo]);

  if (!game) return null;
  const over = game.phase === 'over';
  const iAsked = over && game.rematch?.[game.me];
  const theyAsked = over && game.rematch?.[otherPlayer(game.me)];

  return (
    <GameView game={game} me={game.me}>
      {over ? (
        <button
          type="button"
          className={`${btn} btn-primary`}
          onClick={game.requestRematch}
          disabled={iAsked || !room.opponent.connected}
        >
          {iAsked ? 'Waiting…' : theyAsked ? 'Accept rematch' : 'Rematch'}
        </button>
      ) : (
        // Tap twice to resign, so a slip of the finger doesn't end the game.
        <button
          type="button"
          className={`${btn} ${confirmResign ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => (confirmResign ? game.resign() : setConfirmResign(true))}
          onBlur={() => setConfirmResign(false)}
        >
          {confirmResign ? 'Sure? Resign' : 'Resign'}
        </button>
      )}
      <button type="button" className={`${btn} btn-secondary`} onClick={() => goTo('menu')}>
        Leave
      </button>
    </GameView>
  );
}

// Online messages under the status bar: server refusals, rematch requests.
function OnlineNotes({ game }) {
  const over = game.phase === 'over';
  const theyAsked = over && game.rematch?.[otherPlayer(game.me)] && !game.rematch?.[game.me];
  const note = game.error ?? (theyAsked ? 'Your opponent wants a rematch.' : null);
  if (!note) return null;
  return (
    <p
      role="alert"
      className={`block-surface px-3 py-1 text-sm ${game.error ? 'border-danger text-text' : 'text-accent-soft'}`}
    >
      {note}
    </p>
  );
}

function GameView({ game, me, children }) {
  useGameSounds(game.action);
  useLowTimeSound(game.clock, me);
  // Phones and tablets only: is the Game Tracker showing over the game?
  const [trackerOpen, setTrackerOpen] = useState(false);
  useEffect(() => {
    if (!trackerOpen) return;
    const onKey = (e) => e.key === 'Escape' && setTrackerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trackerOpen]);

  const justReversed = game.phase === 'draw' && game.log.at(-1)?.card.value === CARD_TYPES.REVERSE;
  const myDraw = game.phase === 'draw' && (!me || game.current === me);

  // Each player keeps their own side of the board (a Reverse turns the board
  // so they still do), so the top clock is always the far player's: Player 2
  // on a shared screen, your opponent online.
  const { shownFlipped, spinning } = useBoardSpin(game.flipped);
  const topPlayer = me === 2 ? 1 : 2;
  const clockFor = (player) => (
    <ChessClock
      player={player}
      color={game.colors[player]}
      ms={game.clock[player]}
      since={game.clock.since}
      running={game.clock.running === player}
      me={me}
    />
  );

  return (
    <>
      <div className="flex items-center justify-center gap-2">
        <StatusBar
          phase={game.phase}
          current={game.current}
          colors={game.colors}
          movesLeft={game.movesLeft}
          result={game.result}
          inCheck={game.inCheck}
          me={me}
        />
        <SoundButton className={`${corner} max-lg:absolute max-lg:left-2 lg:w-12`} />
        <TrackerButton
          open={trackerOpen}
          onClick={() => setTrackerOpen((o) => !o)}
          className={`${corner} right-2 ${trackerOpen ? 'fixed z-40 bg-panel' : 'absolute'}`}
        />
      </div>
      {me && <OnlineNotes game={game} />}

      {/* PC (1024px and up): one row of cards, board, tracker. Smaller screens:
          the board nearly fills the width, with the cards under your timer.
          On tablets (sm) it leaves enough height for the whole deck to show. */}
      <div className="flex w-[calc(100vw-1rem)] flex-col items-center justify-center gap-2 lg:w-full lg:flex-row lg:gap-6">
        <CardArea phase={game.phase} canDraw={myDraw} card={game.card} movesLeft={game.movesLeft} onDraw={game.draw} />

        <div className="flex w-full max-w-[min(100%,var(--board-size),max(280px,100dvh_-_18rem))] min-w-0 flex-col gap-1.5 sm:max-w-[min(100%,var(--board-size),max(280px,86.5dvh_-_15.75rem))] lg:max-w-[min(92vw,var(--board-size),max(280px,100dvh_-_22rem))] lg:flex-1 lg:gap-2">
          {clockFor(topPlayer)}
          <div className="relative">
            <Board
              board={game.board}
              flipped={shownFlipped}
              spinning={spinning}
              selected={game.selected}
              targets={game.targets}
              lastMove={game.lastMove}
              checkSquare={game.checkSquare}
              onSquareClick={game.selectSquare}
            />
            {/* Fades out by itself; key = turn number, so each Reverse shows it once */}
            {justReversed && (
              <p key={game.log.length} role="status" className="swap-note">
                <span className="block font-bold text-accent-soft">Colours swapped</span>
                Each player keeps their own time
              </p>
            )}
            {game.promotion && (
              <PromotionPicker color={game.currentColor} onPick={game.promote} onCancel={game.cancelPromotion} />
            )}
          </div>
          {clockFor(otherPlayer(topPlayer))}
        </div>

        {/* PC: beside the board. Smaller screens: hidden until the menu button
            opens it over the game; a tap outside the panel closes it. */}
        <div
          onClick={(e) => e.target === e.currentTarget && setTrackerOpen(false)}
          className={`lg:contents ${
            trackerOpen ? 'fixed inset-0 z-30 flex flex-col items-center bg-ink/75 px-2 pt-16 pb-4' : 'hidden'
          }`}
        >
          <GameTracker
            phase={game.phase}
            current={game.current}
            colors={game.colors}
            movesLeft={game.movesLeft}
            cardsLeft={game.cardsLeft}
            captures={game.captures}
            log={game.log}
            result={game.result}
            me={me}
            open={trackerOpen}
          />
        </div>
      </div>

      <div className="flex justify-center gap-2 sm:gap-3">{children}</div>
    </>
  );
}
