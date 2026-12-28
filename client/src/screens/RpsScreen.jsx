import { CHOICES, otherPlayer } from '@shared';
import useRps from '../hooks/useRps.js';
import useOnlineRps from '../hooks/useOnlineRps.js';
import RpsHand from '../components/RpsHand.jsx';
import HandArt from '../components/HandArt.jsx';
import { playerName } from '../lib/names.js';

// Rock-paper-scissors to decide who goes first. The winner plays White.
// Local: pass and play on one device. Online (`online`): each player picks
// on their own device and the server reveals both picks at once.
export default function RpsScreen(props) {
  return props.online ? <OnlineRps {...props} /> : <LocalRps {...props} />;
}

function LocalRps({ goTo }) {
  const rps = useRps();
  return (
    <RpsView rps={rps} name={(player) => playerName(player)} onStart={() => goTo('game', { white: rps.winner })} />
  );
}

function OnlineRps({ goTo }) {
  const rps = useOnlineRps();
  return (
    <RpsView rps={rps} name={(player) => playerName(player, rps.me)} onStart={() => goTo('game', { online: true })} />
  );
}

function RpsView({ rps, name, onStart }) {
  const online = Boolean(rps.me);
  const winnerName = rps.winner ? name(rps.winner) : null;
  const youWon = online && rps.winner === rps.me;

  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <div className="flex w-full flex-col items-center gap-6 py-4 text-center">
        <h2 className="title text-[clamp(2.6rem,7vw,5rem)]">Who goes first?</h2>

        {rps.picking && (
          <>
            <p className="text-xl">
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
                  <span className="text-base text-text-muted">Player {otherPlayer(rps.picking)}, look away!</span>
                </>
              )}
            </p>
            <div className="flex justify-center gap-1.5">
              {CHOICES.map((choice) => (
                <div key={choice} className="flex flex-col items-center gap-2">
                  <RpsHand choice={choice} onClick={() => rps.pick(choice)} />
                  <span className="font-display text-2xl font-bold capitalize">{choice}</span>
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

        {rps.phase === 'reveal' && <p className="title animate-pulse text-6xl">{rps.countdown}</p>}

        {rps.phase === 'result' && (
          <>
            <div className="flex items-center justify-center gap-4 sm:gap-10">
              {[1, 2].map((player) => (
                <div key={player} className="contents">
                  {player === 2 && <span className="font-display text-2xl font-bold text-text-muted">vs</span>}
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
                <p className="font-display text-4xl font-bold">Tie!</p>
                <button type="button" className="btn btn-primary w-60" onClick={rps.playAgain}>
                  Play again
                </button>
              </>
            ) : (
              <>
                <p className="font-display text-4xl font-bold">
                  {online ? (youWon ? 'You win!' : 'Opponent wins!') : `${winnerName} wins!`} <br />
                  <span className="font-sans text-base font-normal text-text-muted">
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
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink p-6"
        >
          <span className="h-28 w-28 opacity-90">
            <HandArt choice="paper" />
          </span>
          <span className="font-display text-4xl font-bold">Player 1 has picked.</span>
          <span className="text-lg text-text-muted">Pass the device to Player 2</span>
          <span className="btn btn-primary mt-4 w-64">Tap when ready</span>
        </button>
      )}
    </div>
  );
}
