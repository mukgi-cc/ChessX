// The first screen: the CHESSX main menu card (style from the Figma main
// menu card, page 1). It uses the shared theme classes in index.css
// (.panel, .title-gradient, .btn-primary, .btn-secondary), like every screen.
export default function MainMenuScreen({ goTo }) {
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
          <button
            type="button"
            onClick={() => goTo('lobby', { mode: 'create' })}
            className="btn btn-secondary h-[58px] text-lg"
          >
            Create Lobby
          </button>
          <button
            type="button"
            onClick={() => goTo('lobby', { mode: 'join' })}
            className="btn btn-secondary h-[58px] text-lg"
          >
            Join Lobby
          </button>
        </nav>
      </div>
    </div>
  );
}
