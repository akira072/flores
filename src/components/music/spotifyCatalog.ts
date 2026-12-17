export type SpotifyKind = 'track' | 'album' | 'playlist';
export type SpotifyUri = `spotify:${SpotifyKind}:${string}`;
export type SpotifyTrack = { title: string; artist: string; uri: SpotifyUri };

export const curatedTracks: readonly SpotifyTrack[] = [
  { title: 'Tum Hi Ho', artist: 'Arijit Singh, Mithoon', uri: 'spotify:track:56zZ48jdyY2oDXHVnwg5Di' },
  { title: 'La Vie en Rose', artist: 'Édith Piaf', uri: 'spotify:track:40JGmoaRo1l28WWABvbLVN' },
  { title: 'Until I Found You', artist: 'Stephen Sanchez', uri: 'spotify:track:2PWIdXtLdUwtLN9tn3gzCI' },
  { title: 'Jashn-E-Bahaaraa', artist: 'A.R. Rahman, Javed Ali', uri: 'spotify:track:1O5mTSQa0sCce9ghhDqIZl' },
  { title: 'Dil Diyan Gallan', artist: 'Atif Aslam, Vishal-Shekhar', uri: 'spotify:track:5MnAi6ZF7cE8pAz7wYr9Ta' },
  { title: 'Apocalypse', artist: 'Cigarettes After Sex', uri: 'spotify:track:2N66X8ltrzANr0o6rfwIRi' },
  { title: 'Flores Amarillas', artist: 'Floricienta', uri: 'spotify:track:20FJlhMZhxGlsLCUVL1jYC' },
];

export function shuffledTracks(random = Math.random): SpotifyTrack[] {
  const copy = [...curatedTracks];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const uriPattern = /^spotify:(track|album|playlist):[a-zA-Z0-9]{22}$/;
export function parseSpotifyUri(input: string): SpotifyUri | null {
  const value = input.trim();
  if (uriPattern.test(value)) return value as SpotifyUri;
  try {
    const url = new URL(value.startsWith('open.spotify.com/') ? `https://${value}` : value);
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com' || url.port || url.username || url.password) return null;
    const match = url.pathname.match(/^\/(?:intl-[a-zA-Z-]+\/)?(?:embed\/)?(track|album|playlist)\/([a-zA-Z0-9]{22})\/?$/);
    return match ? `spotify:${match[1]}:${match[2]}` as SpotifyUri : null;
  } catch { return null; }
}
export function spotifyUrl(uri: SpotifyUri) { return `https://open.spotify.com/${uri.split(':').slice(1).join('/')}`; }
