import { useEffect, useState } from 'react';

// The first screen: the CHESSX main menu card (style from the Figma main
// menu card, page 1). It uses the shared theme classes in index.css
// (.panel, .title-gradient, .btn-primary, .btn-secondary), like every screen.
export default function MainMenuScreen({ goTo }) {
  const [toast, setToast] = useState(null);

  // Hide the "coming soon" message after a moment.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const soon = () => setToast('Online play is coming soon');

  return (
    <div className="flex min-h-[calc(100dvh-2rem)] w-full items-center justify-center">
      <div className="panel relative flex w-[min(400px,92vw)] flex-col items-center gap-10 overflow-hidden px-6 pt-14 pb-12 sm:min-h-[470px]">
        <h1 className="title-gradient text-[clamp(2.6rem,12vw,3.6rem)] leading-none font-black tracking-[0.18em] uppercase">
          ChessX
        </h1>

        <nav className="flex w-full max-w-[240px] flex-col gap-5">
          <button type="button" onClick={() => goTo('rps')} className="btn btn-primary h-[58px] text-lg">
            Play Local
          </button>

          {['Create Lobby', 'Join Lobby'].map((label) => (
            <button
              key={label}
              type="button"
              onClick={soon}
              aria-describedby="online-soon"
              className="btn btn-secondary relative h-[58px] text-lg"
            >
              {label}
              <span className="absolute -top-2 -right-2 rounded-full bg-accent-dark px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                Soon
              </span>
            </button>
          ))}
        </nav>

        <p
          id="online-soon"
          role="status"
          className={`panel-section absolute bottom-4 bg-panel px-3 py-1 text-sm text-text-accent transition-opacity ${
            toast ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {toast ?? 'Online play is coming soon'}
        </p>
      </div>
    </div>
  );
}
