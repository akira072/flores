import type { SpotifyUri } from './spotifyCatalog';

type PlaybackEvent = { data: { isPaused?: boolean; isBuffering?: boolean; playingURI?: string } };
export type SpotifyController = {
  pause(): void;
  destroy(): void;
  addListener(event: 'ready' | 'playback_started' | 'playback_update', listener: (event: PlaybackEvent) => void): void;
};
type SpotifyAPI = { createController(element: HTMLElement, options: { uri: SpotifyUri; width: number; height: number }, callback: (controller: SpotifyController) => void): void };
declare global { interface Window { onSpotifyIframeApiReady?: (api: SpotifyAPI) => void } }

let pending: Promise<SpotifyAPI> | null = null;
// The official script announces its API through a callback rather than onload.
// Share a single load and permit retry after errors or a blocked connection.
export function loadSpotifyEmbed(): Promise<SpotifyAPI> {
  if (pending) return pending;
  pending = new Promise<SpotifyAPI>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    const previous = window.onSpotifyIframeApiReady;
    const cleanup = () => {
      window.clearTimeout(timer);
      if (window.onSpotifyIframeApiReady === ready) window.onSpotifyIframeApiReady = previous;
      script.onerror = null;
    };
    const fail = () => { cleanup(); script.remove(); pending = null; reject(new Error('Spotify player could not load.')); };
    const ready = (api: SpotifyAPI) => { cleanup(); resolve(api); };
    const timer = window.setTimeout(fail, 15000);
    window.onSpotifyIframeApiReady = ready;
    script.onerror = fail;
    document.body.append(script);
  });
  return pending;
}
