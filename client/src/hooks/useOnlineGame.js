import { useCallback, useMemo, useState } from 'react';
import { ChessEngine } from '@shared';
import useOnline, { online } from './useOnline.js';

// Online version of useGame(): same shape, so GameScreen draws both.
//
// The real game is on the server. Here we only keep a copy of the position
// to highlight where a piece can go; every draw and move is sent to the
// server, which checks it and sends the new state to both players. If the
// server says no, `error` says why.
export default function useOnlineGame() {
  const { room, receivedAt } = useOnline();
  const g = room?.game;
  const me = room?.me ?? 1;

  const engine = useMemo(() => (g ? new ChessEngine(g.fen) : null), [g]);

  const [selected, setSelected] = useState(null);
  const [promotion, setPromotion] = useState(null); // { from, to }
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const myColor = g?.colors[me];
  const myMove = g?.phase === 'move' && g?.current === me;
  // A selection from before the position changed no longer counts.
  const selectedNow = selected && engine?.get(selected)?.color === myColor && myMove ? selected : null;

  // Worked out once per server update, not on every redraw.
  const derived = useMemo(() => derive(g, engine, receivedAt), [g, engine, receivedAt]);

  const legal = useCallback(
    (square) =>
      myMove ? engine.moves({ color: myColor, ...(square ? { square } : {}) }).filter((m) => m.captured !== 'k') : [],
    [engine, myMove, myColor],
  );
  const targets = useMemo(
    () => (selectedNow ? [...new Set(legal(selectedNow).map((m) => m.to))] : []),
    [legal, selectedNow],
  );

  if (!g) return null;

  // You always sit at the bottom: Black players see the board from Black's
  // side. Only a Reverse (which swaps colours) ever turns the board.
  const flipped = myColor === 'b';

  async function send(action) {
    setBusy(true);
    setError(null);
    const reply = await action();
    setBusy(false);
    if (!reply.ok) setError(reply.error);
    return reply;
  }

  function play(from, to, promo) {
    setSelected(null);
    setPromotion(null);
    send(() => online.move({ from, to, ...(promo ? { promotion: promo } : {}) }));
  }

  function selectSquare(square) {
    if (!myMove || promotion || busy) return;
    const piece = engine.get(square);

    if (selectedNow && targets.includes(square)) {
      const needsPromotion = legal(selectedNow).some((m) => m.to === square && m.promotion);
      if (needsPromotion) setPromotion({ from: selectedNow, to: square });
      else play(selectedNow, square);
      return;
    }

    if (piece && piece.color === myColor && square !== selectedNow) setSelected(square);
    else setSelected(null);
  }

  return {
    ...derived,
    phase: g.phase,
    current: g.current,
    currentColor: g.colors[g.current],
    colors: g.colors,
    card: g.card,
    movesLeft: g.movesLeft,
    cardsLeft: g.cardsLeft,
    result: g.result,
    lastEvent: g.lastEvent,
    action: g.action, // what just happened, for the sounds
    log: g.log,
    captures: g.captures,
    lastMove: g.lastMove,
    selected: selectedNow,
    targets,
    flipped,
    promotion,

    // Online extras
    me,
    myTurn: g.current === me && g.phase !== 'over',
    error,
    rematch: room.rematch,

    draw() {
      if (g.phase !== 'draw' || g.current !== me || busy) return;
      setSelected(null);
      send(online.draw);
    },
    selectSquare,
    promote: (type) => play(promotion.from, promotion.to, type),
    cancelPromotion: () => setPromotion(null),
    resign: () => send(online.resign),
    requestRematch: () => send(online.rematch),
  };
}

// What the board and clocks need from a server update.
function derive(g, engine, receivedAt) {
  if (!g) return null;
  const board = engine.board();
  return {
    board,
    checkSquare: board.flat().find((p) => p && p.type === 'k' && engine.inCheck(p.color))?.square ?? null,
    inCheck: g.phase !== 'over' && engine.inCheck(g.colors[g.current]),
    // Chess clock: the server keeps the real time and ends the game when it
    // runs out. The clock bars count the running one down from `since`.
    clock: { 1: g.clock[1], 2: g.clock[2], running: g.clock.running, since: receivedAt },
  };
}
