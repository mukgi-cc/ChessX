import useGame from '../hooks/useGame.js';
import Board from '../components/Board.jsx';
import StatusBar from '../components/StatusBar.jsx';
import PromotionPicker from '../components/PromotionPicker.jsx';
import CardArea from '../components/CardArea.jsx';
import GameTracker from '../components/GameTracker.jsx';

// Three buttons fit side by side even on a phone.
const btn = 'btn w-[min(10rem,calc((100vw-3rem)/3))] px-2';

// The main game: status, cards (left), board, Game Tracker (right) and controls.
// `white` says which player (1 or 2) won rock-paper-scissors and starts as White.
export default function GameScreen({ goTo, white = 1 }) {
  const game = useGame({ white });

  return (
    <>
      <StatusBar
        phase={game.phase}
        current={game.current}
        colors={game.colors}
        movesLeft={game.movesLeft}
        result={game.result}
        inCheck={game.inCheck}
      />

      <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row">
        <CardArea phase={game.phase} card={game.card} movesLeft={game.movesLeft} onDraw={game.draw} />

        <div className="relative w-full max-w-[min(92vw,var(--board-size),max(280px,100dvh_-_16rem))]">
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

        <GameTracker
          phase={game.phase}
          current={game.current}
          colors={game.colors}
          movesLeft={game.movesLeft}
          cardsLeft={game.cardsLeft}
          captures={game.captures}
          log={game.log}
          result={game.result}
        />
      </div>

      <div className="flex justify-center gap-2 sm:gap-3">
        <button type="button" className={`${btn} btn-primary`} onClick={() => goTo('rps')}>
          New game
        </button>
        <button type="button" className={`${btn} btn-secondary`} onClick={() => goTo('menu')}>
          Main menu
        </button>
        <button type="button" className={`${btn} btn-secondary`} onClick={game.flip}>
          Flip board
        </button>
      </div>
    </>
  );
}
