# Property trading game

A property trading board game for 2 to 10 players, on one device or online with a room code.

- `public/index.html` is the finished game. It is one file with no server of its own.
- `src/` holds the code and pictures. After a change, run `node build.js`.
- `node test/rules.js` plays automatic games and checks the rules.
- `node test/crypt.js` checks the encryption used when the page is opened from a plain http network address.

Online rooms run in the host's browser. Moves are encrypted with the room code and passed through free public MQTT relays (see `src/net.js`), which come with no uptime guarantee.

Hosting: Vercel, framework preset "Other", no build command. It serves the `public` folder.
