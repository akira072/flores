// Adapted from React Bits' original CSS GooeyNav, David Haz (2025).
// https://github.com/DavidHDev/react-bits/blob/94dd5996444cc86135233f0e69452890c014945f/src/ts-default/Components/GooeyNav/GooeyNav.tsx
// MIT + Commons Clause; see licenses/react-bits-gooey-nav.txt.
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { createGooeyParticles, GOOEY_BURST_MS, type GooeyParticle } from './gooeyMotion';

type Item = { label: string; icon: ReactNode; controls: string };

// Two controlled native controls. The indicator travels between equal-width
// tabs, while its droplets move with it. All animation ends after a click.
export default function GooeyNav({ items, activeIndex, onChange }: { items: readonly [Item, Item]; activeIndex: 0 | 1; onChange: (index: 0 | 1) => void }) {
  const filterId = `flores-gooey-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [burst, setBurst] = useState<{ key: number; particles: GooeyParticle[] } | null>(null);
  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), GOOEY_BURST_MS);
    return () => window.clearTimeout(timer);
  }, [burst]);
  function select(index: 0 | 1) {
    if (index === activeIndex) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Generate randomness only in the click handler, not during SSR.
      const particles = createGooeyParticles();
      setBurst(previous => ({ key: (previous?.key ?? 0) + 1, particles }));
    } else setBurst(null);
    onChange(index);
  }
  return <div className="music-gooey-nav" role="group" aria-label="Spotify music selection" data-active={activeIndex} data-burst={burst ? 'true' : 'false'}>
    <svg className="music-gooey-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id={filterId} x="-25%" y="-65%" width="150%" height="230%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="blur"/>
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo"/>
          <feFlood floodColor="#c8f5d9" result="ink"/>
          <feComposite in="ink" in2="goo" operator="in" result="liquid"/>
          <feMerge><feMergeNode in="liquid"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
    </svg>
    <div className="music-gooey-field" aria-hidden="true" style={burst ? { filter: `url("#${filterId}")` } : undefined}>
      <span className="music-gooey-indicator">
        <span className="music-gooey-pill" key={burst ? `pill-${burst.key}` : 'rest'}/>
        {burst && <span className="music-gooey-burst" key={burst.key}>
          {burst.particles.map((p, i) => <span key={i} className="music-gooey-particle" style={{
            '--anchor-x': `${p.x}%`, '--anchor-y': `${p.y}%`,
            '--inside-x': `${p.insideX}px`, '--inside-y': `${p.insideY}px`,
            '--spread-x': `${p.spreadX}px`, '--spread-y': `${p.spreadY}px`,
            '--size': `${p.size}px`, '--delay': `${p.delay}ms`, '--duration': `${p.duration}ms`,
          } as CSSProperties}/>)}
        </span>}
      </span>
    </div>
    {items.map((item, i) => <button type="button" key={item.controls} className="music-gooey-tab" aria-pressed={activeIndex === i} aria-controls={item.controls} onClick={() => select(i as 0 | 1)}>{item.icon}<span>{item.label}</span></button>)}
  </div>;
}
