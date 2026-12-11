# Multiplayer Phase: Risks and Safeguards

**When to use:** at the start of build step 5 (move game state to a Socket.io server and add rooms). Read this first and build every item below as part of that phase.

**Setup assumed:** Node.js + Socket.io on Render, no database. Games and invite links live only in server memory.

## Risk 1: A deploy or restart wipes all live games and invite links

Rooms are in memory; Render replaces the instance on every deploy, restart, crash or maintenance.

- [x] Handle SIGTERM (Render gives 30 s, can raise to 300 s): send every room a `server_restarting` event.
- [x] Client shows "Server updated, game ended" instead of a frozen board.
- [x] Client reconnects with backoff; if the room is gone, show "This invite link has expired" with a New game button.
- [ ] Deploy at quiet times; turn off auto-deploy on every push once real players exist.
- [ ] Optional later: send full state (FEN, deck, turn) after each move so players can resume from a resume code.
- [ ] Later, to survive restarts: keep room state in Render Key Value (Redis), also needed for more than one instance.

## Risk 2: Rooms never closed slowly use up memory

- [x] Delete a room as soon as the game ends. _Built as: a finished room is kept 5 min for Rematch, then deleted; it's deleted at once when a player leaves._
- [x] Track `lastActivity`; a cleanup timer every 60 s deletes: rooms nobody joined within 15 min; rooms with no moves for 30 min; rooms where both players disconnected for 2 min.
- [x] Disconnected player gets a 60 s grace period before forfeit.
- [x] Cap total rooms (e.g. 50,000 per instance); refuse new rooms politely when full.
- [x] Log room count and memory every few minutes.
- [x] Keep room objects small: FEN, deck, players, turn, timestamps.

## Risk 3: Spam (scripted room creation)

- [x] Rate-limit room creation per IP: 5 per minute, 30 per hour.
- [x] Max 3 open rooms per IP.
- [x] Rate-limit socket events per connection (max 10/s); disconnect offenders.
- [x] Max 10 connections per IP.
- [x] Validate every event on the server: room, player, turn, legal move, card allows it. Never trust the client.
- [x] Socket.io `maxHttpBufferSize` about 10 KB.
- [x] Real client IP from `X-Forwarded-For` (Render proxy). Turn on with `TRUST_PROXY=1`.
- [ ] Optional later: CAPTCHA (Cloudflare Turnstile) on Create game.

## Risk 4: Guessable invite links

- [ ] Cryptographically random room ID, at least 21 characters (nanoid or `crypto.randomUUID`). Never `Math.random` or counters.
      _Decided differently: rooms use a 6-character code people can type (`crypto.randomInt`, 31 symbols ≈ 890 million codes). Guessing is held back by the failed-join limit (10 per minute per IP), codes only live while the room is open, and a seat can only be retaken with its secret token. Revisit if rooms get guessed in practice._
- [x] Only 2 seats per room; a third gets "Game is full".
- [x] Each player gets a secret player token stored in the browser (sessionStorage); reconnecting requires it.
- [x] Links expire with their room.
- [x] Rate-limit failed joins per IP.
- [ ] HTTPS only (Render default).

## Done checklist

- [x] A deploy shows players a clear "game ended" message.
- [x] Abandoned and finished rooms are deleted automatically.
- [x] Room creation and socket events are rate-limited.
- [ ] Invite IDs are long and random, rooms hold 2 players, reconnect needs the token. _(All but "long": see Risk 4.)_
- [x] Room count and memory are logged.

## Scaling note (later)

Start on one Render instance with WebSocket-only transport. Render has no sticky sessions, so a second instance needs the Socket.io Redis adapter plus Render Key Value. Autoscaling needs Render Pro or higher.

Sources: render.com/docs/websocket, render.com/docs/scaling, socket.io/docs/v4/using-multiple-nodes
