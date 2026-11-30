// Who is on the show. Change these to reuse the game with a different cast.
// Content text can use {host} and {players}; they are filled in on screen.
export const CAST = {
  host: 'Ben',
  players: ['Gary', 'Ujjwal'],
};

export function playersText({ players }) {
  if (!players.length) return 'the elves';
  if (players.length === 1) return players[0];
  return `${players.slice(0, -1).join(', ')} & ${players.at(-1)}`;
}

export const fillCast = (text, cast = CAST) =>
  text.replaceAll('{host}', cast.host).replaceAll('{players}', playersText(cast));
