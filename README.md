# Flores

**Flowers that never fade, written in code.**

Flores is a browser-based, procedural botanical gallery built with Next.js, React Three Fiber, Three.js and TypeScript. Six flowers unfold into a final digital bouquet.

## Experience

- Rose, lily, tulip, sunflower, lavender, hydrangea and the final bouquet.
- Particle mode and language mode (32 translations of “I love you”).
- Cinematic, non-cyclic chapter transitions and ambient left-edge LaserFlow.
- Scroll or use the previous/next controls to explore. Drag to orbit.
- Keyboard: Left/Right arrows to change chapters; Home/End to jump to the first/final chapter.
- Respects reduced-motion preferences and pauses drawing in hidden tabs.

## Development

Use the Node.js version supported by the project's installed Next.js release and the pnpm version declared in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000.

## Music (v0.11.0)

The local soundtrack player preloads **golden hour** and **her** by JVKE using separate audio elements. Place the licensed recordings at `public/audio/golden-hour.mp3` and `public/audio/her.mp3`. The queue cycles automatically after playback starts, and manual pauses stay paused. The browser controls whether it honors preload hints. Set `NEXT_PUBLIC_FLORES_LOCAL_MUSIC=0` before building for a Spotify-only deployment.

Both players use a compact glass-inspired interface. The soundtrack includes actual playback progress and seeking. The Spotify panel has separate Collection and Your link tabs using React Bits classic GooeyNav, adapted to CSS with no additional WebGL context; reduced-motion preferences disable its particle animation.

The independent Spotify player shuffles the seven curated tracks on its first opening each page visit, selects the first randomized track, and offers a reshuffle button. Visitors can also paste an official Spotify track, album or playlist URL (or URI). No Web API keys are needed. Spotify playback starts only through the visible Spotify controls. Browsing, opening or loading a different Spotify track does not pause local playback; actual Spotify playback events pause the local player. Starting local playback pauses the Spotify embed without closing its panel. Closing Spotify does not automatically resume local music.

The MP3s are not included in the MIT license and are ignored by Git by default. Production deployments must supply your licensed audio separately. Spotify full-song availability and playback depend on the provider and browser.

## Release checks

```bash
pnpm exec tsc --noEmit
pnpm exec eslint .
pnpm test
pnpm build
```

`pnpm test` compares the generated geometry with original commit `8511f01` (ensure that commit is available locally), then checks all directed flower morphs, bouquet transitions, caching, non-cyclic navigation, fonts and license files. Pass a different genuine baseline commit as an argument if needed.

## Architecture

- `src/app`: gallery navigation, theme transitions, presentation.
- `src/components/canvas`: persistent WebGL canvas and accessible fallback.
- `src/components/flowers`: procedural particle rendering, language geometry, morphs and bouquet assembly.
- `src/engine/geometry`: deterministic flower generators and bounded model cache.
- `src/engine/typography`: shared local-font atlas.
- `src/engine/transitions`: shared transition timeline and particle pairing.

## Licensing

Original Flores code is MIT licensed; see [LICENSE.txt](LICENSE.txt). Third-party components and font subsets retain their own terms. LaserFlow is from React Bits (MIT + Commons Clause); the local Noto font subsets use SIL OFL 1.1. See [Third-party notices](THIRD_PARTY_NOTICES.md) and the `licenses/` directory for details.

Review the third-party terms before commercial reuse.
