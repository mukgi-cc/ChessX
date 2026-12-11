// Coming later: the connection to the game server (server/index.js) for
// online play. Kept in one file so the rest of the app never talks to the
// network directly.

export function connect() {
  throw new Error('Online play is not built yet');
}
