import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref, type CSSProperties } from 'react';
import { Music2, Pause, Play, SkipForward } from 'lucide-react';

const tracks = [
  { title: 'golden hour', artist: 'JVKE', file: '/audio/golden-hour.mp3' },
  { title: 'her', artist: 'JVKE', file: '/audio/her.mp3' },
] as const;
function formatTime(value: number) { const seconds = Math.max(0, Math.floor(value)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }

export type SoundtrackHandle = { pause: () => void };

export default function LocalMusicPlayer({ ref, beforePlay }: { ref: Ref<SoundtrackHandle>; beforePlay: () => void }) {
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);
  const active = useRef(0);
  const attempted = useRef(false);
  const request = useRef(0);
  const wantsPlayback = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState({ current: 0, duration: 0 });
  const track = tracks[index];

  const stop = useCallback(() => {
    attempted.current = true;
    wantsPlayback.current = false;
    request.current++;
    for (const audio of audioRefs.current) audio?.pause();
    setPlaying(false);
    setLoading(false);
  }, []);
  useImperativeHandle(ref, () => ({ pause: stop }), [stop]);

  const play = useCallback(async (nextIndex: number, restart = false) => {
    const audio = audioRefs.current[nextIndex];
    if (!audio) return;
    attempted.current = true;
    wantsPlayback.current = true;
    const id = ++request.current;
    for (const other of audioRefs.current) if (other !== audio) other?.pause();
    active.current = nextIndex;
    setIndex(nextIndex);
    setError('');
    setLoading(true);
    setPlaying(false);
    beforePlay();
    audio.volume = 0.55;
    if (restart && audio.readyState > 0) audio.currentTime = 0;
    setProgress({ current: audio.currentTime, duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
    try {
      await audio.play();
    } catch {
      if (id === request.current) {
        wantsPlayback.current = false;
        setLoading(false);
        setError('Unable to play the soundtrack. Check the MP3 or retry.');
      }
    }
  }, [beforePlay]);

  useEffect(() => {
    const remove = () => {
      document.removeEventListener('click', firstGesture, true);
      document.removeEventListener('keydown', firstGesture, true);
    };
    const firstGesture = (event: Event) => {
      if (attempted.current) { remove(); return; }
      if (event.target instanceof Element && event.target.closest('[data-music-controls]')) return;
      if (event instanceof KeyboardEvent && (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key === 'Tab' || event.key === 'Escape')) return;
      attempted.current = true;
      remove();
      void play(active.current);
    };
    document.addEventListener('click', firstGesture, true);
    document.addEventListener('keydown', firstGesture, true);
    return remove;
  }, [play]);

  function toggle() {
    attempted.current = true;
    if (wantsPlayback.current) stop();
    else void play(active.current);
  }
  function skip() {
    const resume = wantsPlayback.current;
    stop();
    const next = (active.current + 1) % tracks.length;
    active.current = next;
    setIndex(next);
    setError('');
    const nextAudio = audioRefs.current[next];
    if (nextAudio && nextAudio.readyState > 0) nextAudio.currentTime = 0;
    setProgress({ current: 0, duration: nextAudio && Number.isFinite(nextAudio.duration) ? nextAudio.duration : 0 });
    if (resume) void play(next, true);
  }

  function updateProgress(audio: HTMLAudioElement, i: number) {
    if (i === active.current) setProgress({ current: audio.currentTime, duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
  }
  function seek(seconds: number) {
    const audio = audioRefs.current[active.current];
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.max(0, Math.min(seconds, audio.duration));
    updateProgress(audio, active.current);
  }
  const percent = progress.duration > 0 ? Math.min(100, progress.current / progress.duration * 100) : 0;

  return <section className="soundtrack-player" aria-label="Local soundtrack" data-music-controls>
    {tracks.map((song, i) => <audio key={song.file} ref={audio => { audioRefs.current[i] = audio; }} src={song.file} preload="auto"
      onLoadedMetadata={event => updateProgress(event.currentTarget, i)} onDurationChange={event => updateProgress(event.currentTarget, i)} onTimeUpdate={event => updateProgress(event.currentTarget, i)}
      onPlaying={event => {
        const audio = event.currentTarget;
        if (active.current !== i) { audio.pause(); return; }
        if (audio.paused) return;
        // A native media-control resume follows the same ownership rule as
        // pressing Play in the Flores player.
        if (!wantsPlayback.current) {
          wantsPlayback.current = true;
          attempted.current = true;
          request.current++;
          beforePlay();
          setError('');
        }
        setPlaying(true);
        setLoading(false);
      }}
      onWaiting={() => { if (active.current === i && wantsPlayback.current) setLoading(true); }}
      onPause={event => {
        const audio = event.currentTarget;
        if (active.current !== i || !audio.paused) return;
        setPlaying(false);
        // Native media controls or OS audio interruptions can pause us too.
        // A natural track ending must still be allowed to advance the queue.
        if (!audio.ended) { wantsPlayback.current = false; request.current++; setLoading(false); }
      }}
      onEnded={() => { if (active.current === i && wantsPlayback.current) void play((i + 1) % tracks.length, true); }}
      onError={() => { if (active.current === i && wantsPlayback.current) { wantsPlayback.current = false; setPlaying(false); setLoading(false); setError('Audio unavailable. Check the MP3 file.'); } }}/>) }
    <div className="soundtrack-bar" data-track={index}>
      <div className="soundtrack-main">
        <div className={`soundtrack-disc${playing ? ' is-playing' : ''}`} aria-hidden="true"><Music2 size={17}/></div>
        <div className="soundtrack-track"><strong key={track.title}>{track.title}</strong><span>{loading ? 'Buffering…' : track.artist}</span></div>
        <div className="soundtrack-controls">
          <button type="button" className="soundtrack-play" onClick={toggle} aria-label={playing || loading ? 'Pause soundtrack' : 'Play soundtrack'} aria-pressed={playing || loading} aria-busy={loading}>
            {playing || loading ? <Pause size={17} fill="currentColor" aria-hidden="true"/> : <Play size={17} fill="currentColor" aria-hidden="true"/>}
          </button>
          <button type="button" className="soundtrack-skip" onClick={skip} aria-label="Next soundtrack song" title="Next song"><SkipForward size={17} aria-hidden="true"/></button>
        </div>
      </div>
      <div className="soundtrack-progress">
        <span className={`music-equalizer${playing ? ' is-playing' : ''}`} aria-hidden="true"><i/><i/><i/><i/></span>
        <input type="range" min={0} max={progress.duration || 1} step={0.1} value={Math.min(progress.current, progress.duration || 1)} disabled={!progress.duration} onChange={event => seek(event.target.valueAsNumber)} aria-label="Soundtrack playback position" aria-valuetext={`${formatTime(progress.current)} of ${formatTime(progress.duration)}`} style={{'--music-progress': `${percent}%`} as CSSProperties}/>
        <span className="soundtrack-time">{formatTime(progress.current)}</span>
      </div>
    </div>
    {error && <p className="music-error" role="status">{error}</p>}
  </section>;
}
