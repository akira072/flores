// Adapted from React Bits' original CSS GooeyNav, David Haz (2025).
// https://github.com/DavidHDev/react-bits/blob/94dd5996444cc86135233f0e69452890c014945f/src/ts-default/Components/GooeyNav/GooeyNav.tsx
// MIT + Commons Clause; see licenses/react-bits-gooey-nav.txt.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

type Item = { label: string; icon: ReactNode; controls: string };
type Particle = { start: [number, number]; end: [number, number]; time: number; scale: number; rotate: number };
const noise = (n = 1) => n / 2 - Math.random() * n;
const point = (distance: number, index: number, count: number): [number, number] => {
  const angle = ((360 + noise(8)) / count) * index * Math.PI / 180;
  return [distance * Math.cos(angle), distance * Math.sin(angle)];
};

// Two controlled native controls; positions are equal-width, so there is no
// DOM measurement, WebGL renderer, imperative particle mutation or idle RAF.
export default function GooeyNav({ items, activeIndex, onChange }: { items: readonly [Item, Item]; activeIndex: 0 | 1; onChange: (index: 0 | 1) => void }) {
  const [burst, setBurst] = useState<{ key: number; particles: Particle[] } | null>(null);
  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 720);
    return () => window.clearTimeout(timer);
  }, [burst]);
  function select(index: 0 | 1) {
    if (index === activeIndex) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const particles = Array.from({ length: 8 }, (_, i): Particle => ({
        start: point(35 + noise(8), 8 - i, 8),
        end: point(8 + noise(5), 8 - i, 8),
        time: 510 + noise(120), scale: 1 + noise(.2), rotate: noise(35),
      }));
      // Generate randomness in the click handler, never during server render.
      setBurst(previous => ({ key: (previous?.key ?? 0) + 1, particles }));
    } else setBurst(null);
    onChange(index);
  }
  return <div className="music-gooey-nav" role="group" aria-label="Spotify music selection" data-active={activeIndex}>
    <div className="music-gooey-field" aria-hidden="true">
      <span className="music-gooey-pill"/>
      {burst && <span className="music-gooey-burst" key={burst.key}>
        {burst.particles.map((p, i) => <span key={i} className="music-gooey-particle" style={{
          '--start-x': `${p.start[0]}px`, '--start-y': `${p.start[1]}px`, '--end-x': `${p.end[0]}px`, '--end-y': `${p.end[1]}px`, '--time': `${p.time}ms`, '--scale': p.scale, '--rotate': `${p.rotate}deg`,
        } as CSSProperties}><i/></span>)}
      </span>}
    </div>
    {items.map((item, i) => <button type="button" key={item.controls} className="music-gooey-tab" aria-pressed={activeIndex === i} aria-controls={item.controls} onClick={() => select(i as 0 | 1)}>{item.icon}<span>{item.label}</span></button>)}
  </div>;
}
