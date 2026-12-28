import MenuArt from '../components/MenuArt.jsx';

// The first screen. Wide screens: the title and buttons on the left, the board
// and cards on the right. Upright screens (phones): the picture on top, the
// buttons at the bottom where thumbs reach. Layout: .menu in index.css.
export default function MainMenuScreen({ goTo }) {
  const btn = 'btn h-[58px] justify-start px-5 text-lg';

  return (
    <div className="menu">
      <MenuArt />
      <div className="menu-actions">
        <h1 className="menu-title">ChessX</h1>
        <nav className="flex flex-col gap-2.5">
          <button type="button" onClick={() => goTo('rps')} className={`${btn} btn-primary`}>
            Play Local
          </button>
          <button type="button" onClick={() => goTo('lobby', { mode: 'create' })} className={`${btn} btn-secondary`}>
            Create Lobby
          </button>
          <button type="button" onClick={() => goTo('lobby', { mode: 'join' })} className={`${btn} btn-secondary`}>
            Join Lobby
          </button>
        </nav>
      </div>
    </div>
  );
}
