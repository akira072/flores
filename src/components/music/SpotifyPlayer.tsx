import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { shuffledTracks, parseSpotifyUri, spotifyUrl, type SpotifyTrack, type SpotifyUri } from './spotifyCatalog';
import { loadSpotifyEmbed, type SpotifyController } from './spotifyEmbed';
import { ChevronDown, ExternalLink, Link2, ListMusic, Music2, Shuffle, X } from 'lucide-react';
import GooeyNav from './GooeyNav';

const tabs = [{ label: 'Collection', icon: <ListMusic size={15} aria-hidden="true"/>, controls: 'spotify-collection-panel' }, { label: 'Your link', icon: <Link2 size={15} aria-hidden="true"/>, controls: 'spotify-link-panel' }] as const;

export type SpotifyHandle = { pause: () => void };

// This child owns the imperative DOM node. React owns only the outer div;
// the Spotify API replaces the placeholder, not a React-managed element.
function Embed({ ref, uri, onPlayback }: { ref: Ref<SpotifyHandle>; uri: SpotifyUri; onPlayback: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<SpotifyController | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [retry, setRetry] = useState(0);
  useImperativeHandle(ref, () => ({ pause: () => controller.current?.pause() }), []);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let current: SpotifyController | undefined;
    let timeout = 0;
    let started = false;
    const mount = document.createElement('div');
    container.appendChild(mount);
    timeout = window.setTimeout(() => {
      if (!disposed) setStatus('error');
    }, 20000);
    loadSpotifyEmbed().then(api => {
      if (disposed) return;
      // The host clips neither the player nor its controls. Resize naturally
      // with the panel; the SDK expects numeric initial dimensions.
      api.createController(mount, { uri, width: Math.max(280, Math.floor(container.clientWidth)), height: uri.startsWith('spotify:track:') ? 152 : 352 }, instance => {
        if (disposed) { instance.destroy(); return; }
        current = instance;
        controller.current = instance;
        instance.addListener('ready', () => { if (!disposed) { window.clearTimeout(timeout); setStatus('ready'); } });
        instance.addListener('playback_started', () => {
          if (!disposed && !started) { started = true; onPlayback(); }
        });
        instance.addListener('playback_update', event => {
          if (disposed) return;
          if (event.data.isPaused === true) started = false;
          else if (event.data.isPaused === false && event.data.isBuffering !== true && !started) {
            started = true;
            onPlayback();
          }
        });
      });
    }).catch(() => { if (!disposed) { window.clearTimeout(timeout); setStatus('error'); } });
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      if (controller.current === current) controller.current = null;
      current?.destroy();
      container.replaceChildren();
    };
  }, [uri, retry, onPlayback]);
  return <>
    <div ref={host} className="spotify-embed-host"/>
    {status === 'loading' && <p className="music-muted" role="status">Loading Spotify…</p>}
    {status === 'error' && <div className="music-note" role="status">Spotify is unavailable. <button type="button" onClick={() => { setStatus('loading'); setRetry(n => n + 1); }}>Retry</button></div>}
  </>;
}

export default function SpotifyPlayer({ ref, open, onOpenChange, onPlayback }: { ref: Ref<SpotifyHandle>; open: boolean; onOpenChange: (open: boolean) => void; onPlayback: () => void }) {
  const [tab, setTab] = useState<0 | 1>(0);
  const [order, setOrder] = useState<SpotifyTrack[]>([]);
  const [selected, setSelected] = useState<SpotifyUri | null>(null);
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const embedRef = useRef<SpotifyHandle>(null);
  useImperativeHandle(ref, () => ({ pause: () => embedRef.current?.pause() }), []);

  // Shuffle on first open per page visit, not during SSR/hydration. The order
  // is preserved while the panel is closed, and can be reshuffled explicitly.
  function shuffle() {
    const next = shuffledTracks();
    setOrder(next);
    setSelected(next[0].uri);
    setError('');
  }
  function toggle() {
    if (!open && order.length === 0) shuffle();
    onOpenChange(!open);
  }
  function close() { onOpenChange(false); triggerRef.current?.focus(); }
  function submitLink() {
    const uri = parseSpotifyUri(link);
    if (!uri) { setError('Paste a valid Spotify song, album or playlist link.'); return; }
    setSelected(uri);
    setError('');
    setLink('');
  }
  return <section className="spotify-player" aria-label="Spotify player" data-music-controls
    onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); close(); } }}>
    <button ref={triggerRef} type="button" className="spotify-toggle" aria-expanded={open}
      aria-controls="flores-spotify-panel" onClick={toggle}><Music2 size={16} aria-hidden="true"/><span>Spotify</span><ChevronDown size={14} className="spotify-chevron" aria-hidden="true"/></button>
    <div id="flores-spotify-panel" className="music-panel" hidden={!open}>
      <div className="music-heading"><div className="spotify-heading-title"><Music2 size={19} aria-hidden="true"/><strong>Spotify</strong></div><button type="button" className="music-close" aria-label="Close Spotify player" onClick={close}><X size={19} aria-hidden="true"/></button></div>
      {open && <GooeyNav items={tabs} activeIndex={tab} onChange={setTab}/>}
      <div className="spotify-choice" id="spotify-collection-panel" hidden={tab !== 0}>
        <label htmlFor="spotify-track-select" className="music-label">Shuffled songs</label>
        <div className="spotify-choice-row"><div className="spotify-select-wrap"><select id="spotify-track-select" value={selected ?? ''} onChange={event => setSelected(event.target.value as SpotifyUri)}>
          {selected && !order.some(track => track.uri === selected) && <option value={selected}>Your Spotify link</option>}
          {order.map(track => <option key={track.uri} value={track.uri}>{track.title} — {track.artist}</option>)}
        </select><ChevronDown size={15} aria-hidden="true"/></div><button type="button" className="spotify-shuffle" onClick={shuffle} aria-label="Shuffle Spotify songs" title="Shuffle"><Shuffle size={18} aria-hidden="true"/></button></div>
      </div>
      <form className="spotify-link" id="spotify-link-panel" hidden={tab !== 1} onSubmit={event => { event.preventDefault(); submitLink(); }}>
        <label htmlFor="spotify-link-input" className="music-label">Spotify song, album or playlist</label>
        <div className="spotify-choice-row"><input id="spotify-link-input" type="text" value={link} onChange={event => setLink(event.target.value)} placeholder="Paste Spotify link" autoComplete="off" aria-invalid={Boolean(error)} /><button className="spotify-load" type="submit">Load</button></div>
        {error && <p role="alert" className="music-error">{error}</p>}
      </form>
      {open && selected && <Embed key={selected} ref={embedRef} uri={selected} onPlayback={onPlayback}/>}
      {selected && <div className="music-note"><a href={spotifyUrl(selected)} target="_blank" rel="noopener noreferrer">Open in Spotify <ExternalLink size={13} aria-hidden="true"/></a></div>}
    </div>
  </section>;
}
