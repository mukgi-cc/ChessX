import useOnline, { online } from '../hooks/useOnline.js';

// Shown on top of the online screens:
// - a small bar while your connection or your opponent's is down,
// - a box when the room is gone (opponent left, expired, server restarted).
export default function OnlineStatus({ goTo }) {
  const { room, connection, closed } = useOnline();

  if (closed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-6 backdrop-blur-sm">
        <div
          role="alertdialog"
          aria-labelledby="room-closed"
          className="panel flex w-[min(380px,92vw)] flex-col items-center gap-6 px-6 py-8 text-center"
        >
          <p id="room-closed" className="text-xl font-bold">
            {closed}
          </p>
          <div className="flex w-full flex-col gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                online.dismissClosed();
                goTo('lobby', { mode: 'create' });
              }}
            >
              New game
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                online.dismissClosed();
                goTo('menu');
              }}
            >
              Main menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  let note = null;
  if (connection === 'reconnecting') note = 'Connection lost. Reconnecting…';
  else if (room?.opponent.present && !room.opponent.connected) {
    note =
      room.game?.phase === 'over'
        ? 'Your opponent left.'
        : 'Your opponent lost connection. Waiting up to a minute for them to come back…';
  }
  if (!note) return null;

  return (
    <p role="status" className="panel-section border-danger bg-panel px-4 py-2 text-center text-sm font-semibold">
      {note}
    </p>
  );
}
