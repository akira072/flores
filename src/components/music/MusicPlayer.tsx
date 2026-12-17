'use client';

import { useCallback, useRef, useState } from 'react';
import LocalMusicPlayer, { type SoundtrackHandle } from './LocalMusicPlayer';
import SpotifyPlayer, { type SpotifyHandle } from './SpotifyPlayer';

const localEnabled = process.env.NEXT_PUBLIC_FLORES_LOCAL_MUSIC !== '0';

export default function MusicPlayer() {
  const [spotifyOpen, setSpotifyOpen] = useState(false);
  const local = useRef<SoundtrackHandle>(null);
  const spotify = useRef<SpotifyHandle>(null);
  const beforeLocalPlay = useCallback(() => spotify.current?.pause(), []);
  const onSpotifyPlayback = useCallback(() => local.current?.pause(), []);

  return <aside className="flores-music" aria-label="Music players" data-music-controls
    onKeyDown={event => event.stopPropagation()}>
    {localEnabled && <LocalMusicPlayer ref={local} beforePlay={beforeLocalPlay}/>}
    <SpotifyPlayer ref={spotify} open={spotifyOpen} onOpenChange={setSpotifyOpen} onPlayback={onSpotifyPlayback}/>
  </aside>;
}
