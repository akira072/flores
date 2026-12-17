# Flores v0.7.1 — clustered bloom typography fix

This cumulative overlay includes all updates from v0.6.2 through v0.7.1;
it can be extracted over the existing v0.6.1 or later project. It is not a
standalone Next.js project. Back up any custom changes first.

The lavender and hydrangea text previously used a continuous bloom envelope,
creating a tube or lampshade appearance. Each bloom now uses short, separate
phrase ribbons fitted to local floret groups. The original particle/depth/line
geometry is unchanged; stronger supporting particles preserve the flower shape.
Shorter complete phrases are selected for small ribbons instead of stretching or
shrinking long phrases to unreadable specks. Small lettering may still need a
closer view. These ribbons are local fitted guides, not individual petal meshes.

The four other flowers, morph transitions, stationary petals, laser settings
and gallery navigation are unchanged.

Stop the dev server with Ctrl+C, then extract into D:\Source\flores\flores,
merging src and replacing matching files. No new dependencies are required.

```powershell
pnpm exec tsc --noEmit
pnpm exec eslint .
node scripts/check-flower-geometry.mjs
node scripts/check-flower-transitions.mjs
pnpm build
pnpm dev
```

Check Lavender and Hydrangea in both modes, including a closer orbit view.
