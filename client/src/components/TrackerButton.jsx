// Menu button for phones and tablets: opens and closes the Game Tracker.
// Three lines when closed, a cross when open. Hidden on PC (1024px and up),
// where the tracker is always beside the board.
export default function TrackerButton({ open, onClick, className = '' }) {
  const label = open ? 'Close Game Tracker' : 'Open Game Tracker';

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls="game-tracker"
      title={label}
      onClick={onClick}
      className={`btn btn-secondary shrink-0 px-0 lg:hidden ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} />
      </svg>
    </button>
  );
}
