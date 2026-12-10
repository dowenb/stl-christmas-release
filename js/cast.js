// Who is on the show. These defaults are used until the host sets names in the host window.
// Content text can use {host} and {players}; they are filled in on screen.
export const DEFAULT_CAST = {
  host: 'Host',
  players: ['Player 1', 'Player 2'],
};

const KEY = 'stl-xmas-cast';
const storage = (() => { try { return globalThis.localStorage ?? null; } catch { return null; } })();

// Blank fields fall back to the defaults. Players are comma separated.
export function castFrom(host, players) {
  const list = players.split(',').map((p) => p.trim()).filter(Boolean);
  return { host: host.trim() || DEFAULT_CAST.host, players: list.length ? list : DEFAULT_CAST.players };
}

function loadCast() {
  try {
    const c = JSON.parse(storage?.getItem(KEY));
    if (c && typeof c.host === 'string' && Array.isArray(c.players)) return c;
  } catch { /* bad JSON or blocked storage: use the defaults */ }
  return {};
}

// Kept apart from the show state, so resetting the show keeps the names.
export const CAST = { ...DEFAULT_CAST, ...loadCast() };

export function setCast(cast) {
  Object.assign(CAST, cast);
  try { storage?.setItem(KEY, JSON.stringify(CAST)); } catch { /* storage unavailable: names last until reload */ }
}

// Seconds of "3, 2, 1, GO!" before each challenge timer starts. 0 starts it straight away.
export const COUNTDOWN_SECONDS = 3;

export function playersText({ players }) {
  if (!players.length) return 'the elves';
  if (players.length === 1) return players[0];
  return `${players.slice(0, -1).join(', ')} & ${players.at(-1)}`;
}

export const fillCast = (text, cast = CAST) =>
  text.replaceAll('{host}', cast.host).replaceAll('{players}', playersText(cast));
