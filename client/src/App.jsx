import { useCallback, useEffect, useState } from 'react';
import MainMenuScreen from './screens/MainMenuScreen.jsx';
import LobbyScreen from './screens/LobbyScreen.jsx';
import RpsScreen from './screens/RpsScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import SpriteGallery from './components/SpriteGallery.jsx';
import OnlineStatus from './components/OnlineStatus.jsx';
import { online } from './hooks/useOnline.js';

// The app moves through these screens:
// main menu → (lobby, online only) → rock-paper-scissors → game.
// Online screens get `online: true` (or are the lobby) and read the room
// from the server through hooks/useOnline.js.
const SCREENS = {
  menu: MainMenuScreen,
  lobby: LobbyScreen,
  rps: RpsScreen,
  game: GameScreen,
  sprites: SpriteGallery,
};

// Open http://localhost:5173/?sprites to see every piece, card and hand.
// An invite link (/?join=CODE) opens the Join Lobby screen with the code filled in.
const params = new URLSearchParams(window.location.search);
const joinCode = params.get('join');
const START = params.has('sprites')
  ? { screen: 'sprites', props: {} }
  : joinCode
    ? { screen: 'lobby', props: { mode: 'join', code: joinCode } }
    : { screen: 'menu', props: {} };

const SCREEN_FOR_STAGE = { waiting: 'lobby', rps: 'rps', game: 'game' };

export default function App() {
  // `props` are handed to the screen, e.g. which player is White after RPS.
  const [{ screen, props }, setView] = useState(START);
  const isOnline = screen === 'lobby' || Boolean(props.online);

  const goTo = useCallback((next, nextProps = {}) => {
    // Leaving the online screens means leaving the room.
    if (next === 'menu' && online.hasSession()) online.leave();
    if (joinCode) window.history.replaceState(null, '', window.location.pathname);
    setView({ screen: next, props: nextProps });
  }, []);

  // Reloaded the page during an online game? Take your seat again.
  useEffect(() => {
    if (!online.hasSession()) return;
    online.rejoin().then((reply) => {
      if (!reply.ok) return;
      setView({ screen: SCREEN_FOR_STAGE[reply.stage] ?? 'menu', props: { mode: 'create', online: true } });
    });
  }, []);

  const Screen = SCREENS[screen];

  // overflow-x-clip: on phones the board's corners pass the screen edge while it
  // spins on a Reverse, and that must not let the page slide sideways.
  return (
    <div
      className={`flex min-h-screen flex-col items-center overflow-x-clip p-4 ${screen === 'game' ? 'gap-2 lg:gap-4' : 'gap-4'}`}
    >
      {/* The main menu card has its own big title. */}
      {screen !== 'menu' && (
        <button type="button" onClick={() => goTo('menu')} title="Main menu">
          <h1 className="title-gradient text-2xl font-black tracking-[0.18em] uppercase sm:text-3xl">ChessX</h1>
        </button>
      )}
      {isOnline && <OnlineStatus goTo={goTo} />}
      <Screen key={screen} goTo={goTo} {...props} />
    </div>
  );
}
