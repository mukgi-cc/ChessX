import { useSyncExternalStore } from 'react';
import { isMuted, setMuted, subscribeMuted } from '../lib/gameSounds.js';

// Small speaker button: turns the game's sounds off and on.
export default function SoundButton({ className = 'w-12' }) {
  const muted = useSyncExternalStore(subscribeMuted, isMuted);
  const label = muted ? 'Turn sounds on' : 'Turn sounds off';

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMuted(!muted)}
      className={`btn btn-secondary shrink-0 px-0 ${muted ? 'text-text-muted' : ''} ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
      </svg>
    </button>
  );
}
