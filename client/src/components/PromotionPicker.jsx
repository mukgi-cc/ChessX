import Piece from './Piece.jsx';
import SquareArt from './SquareArt.jsx';

// Shown over the board when a pawn reaches the last rank.
export default function PromotionPicker({ color, onPick, onCancel }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-panel bg-ink/75">
      <div className="panel flex flex-col items-center gap-4 px-5 py-5 sm:px-7">
        <p className="title-gradient text-lg font-black tracking-[0.12em] uppercase">Promote to</p>
        <div className="flex gap-2">
          {['q', 'r', 'b', 'n'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onPick(type)}
              className="relative h-14 w-14 rounded-control transition hover:shadow-[0_0_18px_rgb(139_92_246/0.6)] hover:ring-3 hover:ring-accent sm:h-16 sm:w-16"
            >
              <SquareArt name="light" className="rounded-control" />
              <Piece piece={{ type, color }} />
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-secondary min-h-10 px-6 text-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
