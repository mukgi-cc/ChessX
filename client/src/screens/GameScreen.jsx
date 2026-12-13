import { useEffect, useState } from 'react';
import useGame from '../hooks/useGame.js';
import useOnlineGame from '../hooks/useOnlineGame.js';
import useOnline from '../hooks/useOnline.js';
import Board from '../components/Board.jsx';
import StatusBar from '../components/StatusBar.jsx';
import PromotionPicker from '../components/PromotionPicker.jsx';
import CardArea from '../components/CardArea.jsx';
import GameTracker from '../components/GameTracker.jsx';
import ChessClock from '../components/ChessClock.jsx';

// Three buttons fit side by side even on a phone.
const btn = 'btn w-[min(10rem,calc((100vw-3rem)/3))] px-2';

// The main game: status, cards (left), board, Game Tracker (right) and controls.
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
      <button type="button" className={`${btn} btn-secondary`} onClick={game.flip}>
        Flip board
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
  const theyAsked = over && game.rematch?.[game.me === 1 ? 2 : 1];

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
      <button type="button" className={`${btn} btn-secondary`} onClick={game.flip}>
        Flip board
      </button>
    </GameView>
  );
}

// Online messages under the status bar: server refusals, rematch requests.
function OnlineNotes({ game }) {
  const over = game.phase === 'over';
  const theyAsked = over && game.rematch?.[game.me === 1 ? 2 : 1] && !game.rematch?.[game.me];
  const note = game.error ?? (theyAsked ? 'Your opponent wants a rematch.' : null);
  if (!note) return null;
  return (
    <p
      role="alert"
      className={`panel-section px-3 py-1 text-sm ${game.error ? 'border-danger text-text' : 'text-accent-soft'}`}
    >
      {note}
    </p>
  );
}

function GameView({ game, me, children }) {
  const myDraw = game.phase === 'draw' && (!me || game.current === me);

  // Each clock sits on its own player's side of the board: the player whose
  // pieces are at the top gets the top bar. So Flip board (and the flip after
  // a Reverse) swaps the bars too.
  const topColor = game.flipped ? 'w' : 'b';
  const topPlayer = game.colors[1] === topColor ? 1 : 2;
  const clockFor = (player) => (
    <ChessClock
      player={player}
      color={game.colors[player]}
      ms={game.clock[player]}
      running={game.clock.running === player}
      me={me}
    />
  );

  return (
    <>
      <StatusBar
        phase={game.phase}
        current={game.current}
        colors={game.colors}
        movesLeft={game.movesLeft}
        result={game.result}
        inCheck={game.inCheck}
        me={me}
      />
      {me && <OnlineNotes game={game} />}

      <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row">
        <CardArea phase={game.phase} canDraw={myDraw} card={game.card} movesLeft={game.movesLeft} onDraw={game.draw} />

        <div className="flex w-full max-w-[min(92vw,var(--board-size),max(280px,100dvh_-_22rem))] flex-col gap-2">
          {clockFor(topPlayer)}
          <div className="relative">
            <Board
              board={game.board}
              flipped={game.flipped}
              selected={game.selected}
              targets={game.targets}
              lastMove={game.lastMove}
              checkSquare={game.checkSquare}
              onSquareClick={game.selectSquare}
            />
            {game.promotion && (
              <PromotionPicker color={game.currentColor} onPick={game.promote} onCancel={game.cancelPromotion} />
            )}
          </div>
          {clockFor(topPlayer === 1 ? 2 : 1)}
        </div>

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
        />
      </div>

      <div className="flex justify-center gap-2 sm:gap-3">{children}</div>
    </>
  );
}
