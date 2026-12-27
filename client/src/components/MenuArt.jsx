import { CARD_TYPES } from '@shared';
import Card from './Card.jsx';
import Piece from './Piece.jsx';
import SquareArt from './SquareArt.jsx';

// The main menu picture: the real board, a few moves into a game, with a fan of
// the real cards on top. Only a picture, so nothing in it can be clicked.
// Sizes are in cqw/cqh (1% of the space it's given), see .menu-art in index.css.

// Capitals are White, small letters are Black, dots are empty squares.
const POSITION = ['r.bqkb.r', 'pppp.ppp', '..n..n..', '....p...', '..BPP...', '.....N..', 'PPP..PPP', 'RNBQK..R'];

const FAN = [
  { color: 'blue', value: CARD_TYPES.SKIP },
  { color: 'green', value: CARD_TYPES.TWO },
  undefined, // the card back
  { color: 'yellow', value: CARD_TYPES.THREE },
  { color: 'red', value: CARD_TYPES.REVERSE },
];

export default function MenuArt() {
  return (
    <div aria-hidden="true" className="menu-art">
      <div className="menu-board">
        {POSITION.flatMap((row, r) =>
          [...row].map((letter, c) => (
            <span key={`${r}${c}`} className="relative">
              <SquareArt name={(r + c) % 2 ? 'dark' : 'light'} />
              {letter !== '.' && (
                <Piece piece={{ type: letter.toLowerCase(), color: letter === letter.toLowerCase() ? 'b' : 'w' }} />
              )}
            </span>
          )),
        )}
      </div>
      {FAN.map((card, i) => (
        <div key={i} className="menu-card" style={{ '--turn': `${(i - 2) * 16}deg` }}>
          <Card card={card} className="w-full" />
        </div>
      ))}
    </div>
  );
}
