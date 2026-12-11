import { CHOICES } from '@shared';
import useRps from '../hooks/useRps.js';
import useOnlineRps from '../hooks/useOnlineRps.js';
import RpsHand from '../components/RpsHand.jsx';
import HandArt from '../components/HandArt.jsx';

// Rock-paper-scissors to decide who goes first. The winner plays White.
// Local: pass and play on one device. Online (`online`): each player picks
// on their own device and the server reveals both picks at once.
export default function RpsScreen(props) {
  return props.online ? <OnlineRps {...props} /> : <LocalRps {...props} />;
}

function LocalRps({ goTo }) {
  const rps = useRps();
  return (
    <RpsView
      rps={rps}
      name={(player) => `Player ${player}`}
      onStart={() => goTo('game', { white: rps.winner, black: rps.winner === 1 ? 2 : 1 })}
    />
  );
}

function OnlineRps({ goTo }) {
  const rps = useOnlineRps();
  return (
    <RpsView
      rps={rps}
      name={(player) => (player === rps.me ? 'You' : 'Opponent')}
      onStart={() => goTo('game', { online: true })}
    />
  );
}

function RpsView({ rps, name, onStart }) {
  const online = Boolean(rps.me);
  const winnerName = rps.winner ? name(rps.winner) : null;
  const youWon = online && rps.winner === rps.me;

  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <div className="panel flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-8 text-center sm:px-10 sm:py-10">
        <h2 className="title-gradient text-2xl font-black tracking-[0.1em] uppercase sm:text-3xl">Who goes first?</h2>

        {rps.picking && (
          <>
            <p className="text-lg">
              {online ? (
                <>
                  <span className="font-bold text-accent-soft">Pick your hand.</span>
                  <br />
                  <span className="text-base text-text-muted">
                    {rps.opponentPicked
                      ? 'Your opponent has picked. Your pick stays hidden until you both have.'
                      : 'Your opponent can’t see your pick.'}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-bold text-accent-soft">Player {rps.picking}</span>, pick your hand.
                  <br />
                  <span className="text-base text-text-muted">Player {rps.picking === 1 ? 2 : 1}, look away!</span>
                </>
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
              {CHOICES.map((choice) => (
                <div key={choice} className="flex flex-col items-center gap-2">
                  <RpsHand choice={choice} onClick={() => rps.pick(choice)} />
                  <span className="font-semibold text-text-accent capitalize">{choice}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {rps.phase === 'waiting' && (
          <>
            <RpsHand choice={rps.myPick} selected />
            <p className="text-lg">
              You picked <span className="font-bold text-accent-soft capitalize">{rps.myPick}</span>.
              <br />
              <span className="animate-pulse text-base text-text-muted">Waiting for your opponent to pick…</span>
            </p>
          </>
        )}

        {rps.phase === 'reveal' && <p className="title-gradient animate-pulse text-6xl font-black">{rps.countdown}</p>}

        {rps.phase === 'result' && (
          <>
            <div className="flex items-center justify-center gap-4 sm:gap-10">
              {[1, 2].map((player) => (
                <div key={player} className="contents">
                  {player === 2 && <span className="text-xl font-black tracking-[0.1em] text-text-muted">VS</span>}
                  <div className="flex flex-col items-center gap-2">
                    <span className={`font-bold ${rps.winner === player ? 'text-accent-soft' : ''}`}>
                      {name(player)}
                    </span>
                    <RpsHand
                      choice={rps.picks[player]}
                      selected={rps.winner === player}
                      flipped={player === 2} // hands face each other
                    />
                    <span className="text-sm text-text-muted capitalize">{rps.picks[player]}</span>
                  </div>
                </div>
              ))}
            </div>

            {rps.winner === 0 ? (
              <>
                <p className="text-2xl font-bold">Tie!</p>
                <button type="button" className="btn btn-primary w-60" onClick={rps.playAgain}>
                  Play again
                </button>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold sm:text-3xl">
                  {online ? (youWon ? 'You win!' : 'Opponent wins!') : `${winnerName} wins!`} <br />
                  <span className="text-base font-normal text-text-muted">
                    {online
                      ? youWon
                        ? 'You play White and move first.'
                        : 'Your opponent plays White and moves first. You play Black.'
                      : `${winnerName} plays White and moves first.`}
                  </span>
                </p>
                <button type="button" className="btn btn-primary w-60" onClick={onStart}>
                  Start game
                </button>
              </>
            )}
          </>
        )}
      </div>

      {rps.phase === 'pass' && (
        // Covers the whole screen so Player 1's pick can't be seen.
        <button
          type="button"
          onClick={rps.ready}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink bg-[radial-gradient(90%_60%_at_50%_0%,rgb(109_40_217/0.18),transparent_70%)] p-6"
        >
          <span className="h-28 w-28 opacity-90">
            <HandArt choice="paper" />
          </span>
          <span className="text-2xl font-bold sm:text-3xl">Player 1 has picked.</span>
          <span className="text-lg text-text-muted">Pass the device to Player 2</span>
          <span className="btn btn-primary mt-4 w-64">Tap when ready</span>
        </button>
      )}
    </div>
  );
}
