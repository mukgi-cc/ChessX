import { useState } from 'react';
import MainMenuScreen from './screens/MainMenuScreen.jsx';
import LobbyScreen from './screens/LobbyScreen.jsx';
import RpsScreen from './screens/RpsScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import EndScreen from './screens/EndScreen.jsx';
import SpriteGallery from './components/SpriteGallery.jsx';

// The app moves through these screens:
// main menu → (lobby, later) → rock-paper-scissors → game → end.
const SCREENS = {
  menu: MainMenuScreen,
  lobby: LobbyScreen,
  rps: RpsScreen,
  game: GameScreen,
  end: EndScreen,
  sprites: SpriteGallery,
};

// Open http://localhost:5173/?sprites to see every piece, card and hand.
const START = new URLSearchParams(window.location.search).has('sprites') ? 'sprites' : 'menu';

export default function App() {
  // `props` are handed to the screen, e.g. which player is White after RPS.
  const [{ screen, props }, setView] = useState({ screen: START, props: {} });
  const goTo = (next, nextProps = {}) => setView({ screen: next, props: nextProps });
  const Screen = SCREENS[screen];

  return (
    <div className="flex min-h-screen flex-col items-center gap-4 p-4">
      {/* The main menu card has its own big title. */}
      {screen !== 'menu' && (
        <button type="button" onClick={() => goTo('menu')} title="Main menu">
          <h1 className="title-gradient text-2xl font-black tracking-[0.18em] uppercase sm:text-3xl">ChessX</h1>
        </button>
      )}
      <Screen key={screen} goTo={goTo} {...props} />
    </div>
  );
}
