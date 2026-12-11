import { useEffect, useState } from 'react';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@shared';
import useOnline, { online } from '../hooks/useOnline.js';

// Online lobby.
// mode 'create': makes a room, shows its code to send to a friend, and waits.
// mode 'join':   type a friend's code to join their room.
// As soon as both players are in, both go to rock-paper-scissors.
export default function LobbyScreen({ goTo, mode = 'create', code: startCode = '' }) {
  const { room } = useOnline();

  // Both players are in: on to rock-paper-scissors.
  const stage = room?.stage;
  useEffect(() => {
    if (stage && stage !== 'waiting') goTo('rps', { online: true });
  }, [stage, goTo]);

  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <div className="panel flex w-[min(440px,92vw)] flex-col items-center gap-6 px-6 py-10 text-center">
        <h2 className="title-gradient text-2xl font-black tracking-[0.1em] uppercase sm:text-3xl">
          {mode === 'create' ? 'Create Lobby' : 'Join Lobby'}
        </h2>
        {mode === 'create' ? <CreateRoom /> : <JoinRoom startCode={startCode} />}
        <button type="button" className="btn btn-secondary w-full max-w-[240px]" onClick={() => goTo('menu')}>
          Back
        </button>
      </div>
    </div>
  );
}

function CreateRoom() {
  const { room, connection } = useOnline();
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);

  // Make the room once (calling create() twice still makes only one).
  useEffect(() => {
    online.create().then((reply) => !reply.ok && setError(reply.error));
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  if (error) {
    return (
      <>
        <p role="alert" className="panel-section border-danger px-4 py-3">
          {error}
        </p>
        <button
          type="button"
          className="btn btn-primary w-full max-w-[240px]"
          onClick={() => {
            setError(null);
            online.create().then((reply) => !reply.ok && setError(reply.error));
          }}
        >
          Try again
        </button>
      </>
    );
  }

  const code = room?.code;
  if (!code) {
    return (
      <p className="animate-pulse text-text-muted">
        {connection === 'reconnecting' ? 'Trying to reach the game server…' : 'Making your room…'}
      </p>
    );
  }

  const link = `${window.location.origin}/?join=${code}`;
  const copy = async (text, what) => setCopied((await copyText(text)) ? what : 'failed');

  return (
    <>
      <p className="text-text-muted">Send this code to your friend:</p>
      <p
        className="panel-section w-full px-4 py-4 font-mono text-[clamp(2rem,10vw,2.75rem)] font-black tracking-[0.3em] text-text select-all"
        aria-label={`Room code ${code.split('').join(' ')}`}
      >
        {code}
      </p>
      <div className="flex w-full max-w-[320px] gap-3">
        <button type="button" className="btn btn-primary flex-1 px-2" onClick={() => copy(code, 'code')}>
          {copied === 'code' ? 'Copied!' : 'Copy code'}
        </button>
        <button type="button" className="btn btn-secondary flex-1 px-2" onClick={() => copy(link, 'link')}>
          {copied === 'link' ? 'Copied!' : 'Copy link'}
        </button>
      </div>
      {copied === 'failed' && <p className="text-sm text-text-muted">Couldn’t copy. Select the code and copy it.</p>}
      <p className="flex items-center gap-2 text-lg text-accent-soft">
        <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-accent shadow-glow-sm" />
        Waiting for opponent…
      </p>
    </>
  );
}

function JoinRoom({ startCode }) {
  const [code, setCode] = useState(clean(startCode));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (code.length !== ROOM_CODE_LENGTH) {
      setError(`Room codes have ${ROOM_CODE_LENGTH} letters and numbers.`);
      return;
    }
    setBusy(true);
    setError(null);
    const reply = await online.join(code);
    setBusy(false);
    if (!reply.ok) setError(reply.error);
    // On success the lobby moves on by itself (the room's stage changes).
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col items-center gap-4">
      <label htmlFor="room-code" className="text-text-muted">
        Type the code your friend sent you:
      </label>
      <input
        id="room-code"
        value={code}
        onChange={(e) => setCode(clean(e.target.value))}
        maxLength={ROOM_CODE_LENGTH}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        autoFocus
        placeholder={'•'.repeat(ROOM_CODE_LENGTH)}
        className="panel-section w-full px-4 py-3 text-center font-mono text-[clamp(1.75rem,9vw,2.5rem)] font-black tracking-[0.3em] text-text uppercase outline-none placeholder:text-text-muted/40 focus:border-accent focus:shadow-glow-sm"
      />
      {error && (
        <p role="alert" className="panel-section border-danger px-3 py-2 text-sm">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full max-w-[240px]" disabled={busy || !code}>
        {busy ? 'Joining…' : 'Join'}
      </button>
    </form>
  );
}

// Keep only characters a room code can have (also fixes lower case).
function clean(text) {
  return String(text)
    .toUpperCase()
    .split('')
    .filter((ch) => ROOM_CODE_ALPHABET.includes(ch))
    .join('')
    .slice(0, ROOM_CODE_LENGTH);
}

// The clipboard API needs https or localhost; on a phone over the local
// network (http://192.168…) fall back to the old copy command.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}
