// The game server for online play (Node + Express + Socket.IO).
// Run with: npm run dev:server  (or npm run dev for server + website together)
//
// In production (npm run build, then npm start) this one server also hands
// out the built website from dist/, so players open a single address and the
// game talks back to that same address. That's how it runs on Render.
//
// It uses the same rules as the website (shared/) and holds the real game,
// so nobody can cheat by editing the browser. Rooms are in rooms.js, one
// running match in gameSession.js. Safeguards: docs/multiplayer-risks.md.
//
// Settings (.env, see .env.example):
//   PORT         port to listen on (default 3001)
//   CLIENT_URL   website address(es) allowed to connect, comma-separated
//   TRUST_PROXY  set to 1 behind a proxy (Render) to read the real client IP

import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from 'socket.io';
import { DEFAULT_SERVER_PORT } from '../shared/index.js';
import { createRoomHandlers, roomCount } from './rooms.js';

const PORT = Number(process.env.PORT) || DEFAULT_SERVER_PORT;
const PRODUCTION = process.env.NODE_ENV === 'production';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const MAX_CONNECTIONS_PER_IP = 10;

// ---- who may connect (CORS) -------------------------------------------------

const allowedOrigins = (process.env.CLIENT_URL ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

// While developing, also allow the website when it's opened from this
// computer or another device on the same Wi-Fi (http://192.168.x.x:5173).
const LOCAL_NETWORK =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/;

// `host` is the address the request was sent to: a page from this same
// server (the built website) is always allowed.
function originAllowed(origin, host) {
  if (!origin) return !PRODUCTION; // tools like curl send no Origin
  if (host && origin.replace(/^https?:\/\//, '') === host) return true;
  return allowedOrigins.includes(origin) || (!PRODUCTION && LOCAL_NETWORK.test(origin));
}

// ---- servers ---------------------------------------------------------------

const app = express();
app.disable('x-powered-by');
app.get('/health', (_req, res) => res.json({ ok: true, rooms: roomCount() }));

// The built website (npm run build → dist/), when there is one.
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const servesWebsite = existsSync(DIST);
if (servesWebsite) {
  app.use(express.static(DIST, { index: 'index.html', maxAge: '1h' }));
  // Any other page (e.g. an invite link) gets the website too.
  app.use((req, res, next) => (req.method === 'GET' ? res.sendFile('index.html', { root: DIST }) : next()));
}

const httpServer = createServer(app);
const io = new Server(httpServer, {
  transports: ['websocket'], // one instance, WebSocket only (see the scaling note in the risks doc)
  maxHttpBufferSize: 10_000, // no message needs more than a few hundred bytes
  cors: { origin: (origin, done) => done(null, originAllowed(origin)) },
  // Browsers don't apply CORS to WebSockets, so check the Origin here too.
  allowRequest: (req, done) => done(null, originAllowed(req.headers.origin, req.headers.host)),
});

const clientIp = (socket) => {
  const forwarded = TRUST_PROXY && socket.handshake.headers['x-forwarded-for'];
  return (forwarded ? String(forwarded).split(',')[0] : socket.handshake.address).trim();
};

// Max connections per IP.
const connectionsPerIp = new Map();
io.use((socket, next) => {
  const ip = clientIp(socket);
  const count = connectionsPerIp.get(ip) ?? 0;
  if (count >= MAX_CONNECTIONS_PER_IP) return next(new Error('Too many connections'));
  connectionsPerIp.set(ip, count + 1);
  socket.data.ip = ip;
  socket.on('disconnect', () => {
    const left = (connectionsPerIp.get(ip) ?? 1) - 1;
    if (left > 0) connectionsPerIp.set(ip, left);
    else connectionsPerIp.delete(ip);
  });
  next();
});

const rooms = createRoomHandlers(io);
io.on('connection', rooms.onConnection);

httpServer.listen(PORT, () => {
  console.log(
    `ChessX server on http://localhost:${PORT}${servesWebsite ? ' (also serving the website from dist/)' : ''}`,
  );
  console.log(`Website allowed from: ${allowedOrigins.join(', ')}${PRODUCTION ? '' : ' (+ local network)'}`);
});

// Log room count and memory every 5 minutes.
const MB = 1024 * 1024;
setInterval(
  () => {
    const mem = process.memoryUsage();
    console.log(
      `[stats] rooms=${roomCount()} sockets=${io.engine.clientsCount} rss=${Math.round(mem.rss / MB)}MB heap=${Math.round(mem.heapUsed / MB)}MB`,
    );
  },
  5 * 60 * 1000,
).unref();

// A deploy or restart ends every game: say so before going down.
let stopping = false;
function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal}: telling players the server is restarting`);
  rooms.announceRestart();
  setTimeout(() => {
    io.close();
    process.exit(0);
  }, 1000);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
