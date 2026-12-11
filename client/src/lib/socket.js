// The connection to the game server (server/index.js), kept in one file so
// the rest of the app never talks to the network directly.
//
// Server address: VITE_SERVER_URL in .env if set. Otherwise:
// - built website (npm run build): the address the page came from, because
//   the game server hands out the website itself (Render, npm start);
// - while developing: the same computer that served this page, on port 3001.
//   So on the laptop it's http://localhost:3001, and a phone that opened
//   http://192.168.1.20:5173 talks to http://192.168.1.20:3001.

import { io } from 'socket.io-client';
import { DEFAULT_SERVER_PORT } from '@shared';

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD
    ? window.location.origin
    : `${window.location.protocol}//${window.location.hostname}:${DEFAULT_SERVER_PORT}`);

let socket = null;

// The one socket, connected on first use. It reconnects by itself, waiting
// a little longer after each failed try (1 s up to 10 s).
export function getSocket() {
  if (!socket) {
    socket = io(SERVER_URL, {
      transports: ['websocket'],
      autoConnect: false,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10_000,
    });
  }
  if (!socket.connected && !socket.active) socket.connect();
  return socket;
}

// Send an event and wait for the server's answer: { ok: true, ... } or
// { ok: false, error }. Never throws.
export function request(event, data) {
  const s = getSocket();
  return new Promise((resolve) => {
    s.timeout(8000).emit(event, data, (err, reply) => {
      if (err) resolve({ ok: false, error: "Can't reach the game server. Is it running?" });
      else resolve(reply ?? { ok: false, error: 'No answer from the server.' });
    });
  });
}
