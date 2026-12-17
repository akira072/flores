# Third-party notices

Original Flores code is covered by the repository's MIT licence. The following third-party files retain their own terms.

- `src/components/animations/LaserFlow.tsx`: React Bits, copyright David Haz, MIT + Commons Clause. Upstream source: https://github.com/DavidHDev/react-bits/blob/6d8aba2fb120c47160fa415418daff032386372a/src/ts-tailwind/Animations/LaserFlow/LaserFlow.tsx . Licence: `licenses/react-bits.txt`. Flores changes only the timing of its settings-ref assignment in this release. This component is not re-licensed under Flores' MIT licence.
- `src/components/music/GooeyNav.tsx` and scoped GooeyNav styles in `src/app/globals.css`: adapted from React Bits classic CSS GooeyNav by David Haz (2025), MIT + Commons Clause. Upstream: https://github.com/DavidHDev/react-bits/tree/94dd5996444cc86135233f0e69452890c014945f/src/ts-default/Components/GooeyNav . The adapted version uses controlled, native buttons, bounded CSS particles and no new WebGL context. Licence: `licenses/react-bits-gooey-nav.txt`. Not re-licensed under Flores MIT terms.
- `public/fonts/flores-base.ttf`, `flores-hi.ttf`, and `flores-ar.ttf`: modified, renamed glyph subsets of Noto Sans Bold, Noto Sans Devanagari Bold, and Noto Sans Arabic Bold from Debian's fonts-noto-core package. SIL OFL 1.1; see `licenses/noto-core-OFL.txt`.
- `public/fonts/flores-ja.otf`, `flores-ko.otf`, and `flores-zh.otf`: modified, renamed glyph subsets of Noto Sans CJK Bold (JP, KR, SC) from Debian's fonts-noto-cjk package. SIL OFL 1.1; see `licenses/noto-cjk-OFL.txt`.

The public font subsets cover the current 32 phrases only. Regenerate the subsets if translations expand. No source code or assets from Creative Code Reels were incorporated.
