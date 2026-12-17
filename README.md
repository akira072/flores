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
