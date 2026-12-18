# Flores

**Flowers that never fade.**

Flores is an interactive digital flower gallery that expresses love through procedural geometry, multilingual typography, cinematic animation and music. Six individually crafted flowers come together in a final bouquet.

![Flores share artwork — a rose rendered from the project’s own particle geometry](public/flores-share.jpg)

## The experience

- Explore rose, lily, tulip, sunflower, lavender and hydrangea, then watch them assemble into a bouquet.
- Switch between luminous particles and language mode, where 32 translations of “I love you” form the flowers.
- Move through chapters with smooth, non-cyclic transitions and an ambient edge laser.
- Listen to a local soundtrack or choose music through the independent Spotify player.
- Drag to orbit, scroll to advance or use the previous/next buttons. Left/Right arrows navigate chapters; Home/End jump to the first/final chapter.

The gallery respects reduced-motion preferences, pauses continuous rendering in hidden tabs and adjusts rendering resolution when frame pacing is consistently slow. The book button opens a readable list of all 32 phrases, including when WebGL is unavailable.

## Tech stack

Next.js · React · TypeScript · Three.js · React Three Fiber · GLSL · Tailwind CSS · React Bits

## Run locally

Use a Node.js version supported by the installed Next.js release and the pnpm version specified in `package.json`.

```bash
git clone https://github.com/akira072/flores.git
cd flores
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

### Music setup

The local soundtrack supports **golden hour** and **her** by JVKE. Supply your recordings as:

```text
public/audio/golden-hour.mp3
public/audio/her.mp3
```

The player preloads the recordings where the browser allows it, cycles the queue once playback starts and supports seeking. The recordings are separate from the source-code MIT licence. For a Spotify-only build, set `NEXT_PUBLIC_FLORES_LOCAL_MUSIC=0`.

The Spotify player shuffles seven curated tracks at first opening and accepts Spotify track, album and playlist links or URIs. No Web API key is needed. Browsing Spotify does not interrupt local playback; starting actual playback in either player pauses the other. Full-track playback availability is determined by Spotify and the browser.

### Deployment

Set `FLORES_SITE_URL` to your final HTTPS origin (without a path) before building. Vercel's production-domain environment variable is used if no explicit origin is set. The site then generates canonical metadata, Open Graph/Twitter previews, `robots.txt` and `sitemap.xml`. No domain is guessed for local builds.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/app` | Gallery navigation, themes and interface |
| `src/components/canvas` | Persistent WebGL scene and adaptive resolution |
| `src/components/flowers` | Botanical rendering, morphs and bouquet assembly |
| `src/components/music` | Local audio and Spotify players |
| `src/components/accessibility` | Readable multilingual phrase dialog |
| `src/engine/geometry` | Deterministic flower geometry and model caching |
| `src/engine/typography` | Shared multilingual text atlas |
| `src/engine/transitions` | Transition timing and spatial particle pairing |
| `scripts` | Regression and release checks |

## Verification

```bash
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm exec eslint .
pnpm test
pnpm build
pnpm run test:production
```

The release checks verify the original flower geometry against commit `8511f01` (keep that commit available locally), all 30 directed flower morphs, bouquet assembly, rendering policies, music helpers and required font and licence files. Pass another genuine geometry baseline commit to `pnpm test` if needed. The production smoke test checks the built site locally, including metadata, sitemap, fonts, and the non-public development inspector. Build and smoke-test with the same site-origin environment.

GitHub Actions runs these checks on pushes and pull requests to `main`.

Before publishing v1.0.0, verify the following on real browsers and devices:

- All seven chapters, both display modes, fast navigation, and portrait/landscape layout.
- Keyboard focus, screen-reader announcements, reduced motion, and the phrase dialog; review each translation with a fluent speaker.
- Local soundtrack and Spotify playback, seeking, pause/skip, and the mutually exclusive playback behavior.
- Production sharing cards, final domain, and the WebGL-unavailable fallback.
- Add actual desktop/mobile screenshots and the deployed site link to the README.

## Credits and licence

Original Flores code is available under the [MIT licence](LICENSE.txt). React Bits LaserFlow and the adapted GooeyNav retain MIT + Commons Clause terms. The local Noto font subsets retain SIL OFL 1.1 terms.

See [third-party notices](THIRD_PARTY_NOTICES.md) and the [licences](licenses/) before redistributing or commercially reusing these components. Music recordings are separately licensed.
