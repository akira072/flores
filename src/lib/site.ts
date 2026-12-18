// Build-time public origin, never a guessed domain or a preview branch URL.
export function resolveSiteOrigin(explicit?: string, productionHost?: string): string | undefined {
  const value = explicit?.trim() || (productionHost?.trim() ? `https://${productionHost.trim()}` : '');
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export const siteOrigin = resolveSiteOrigin(process.env.FLORES_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL);
export const siteTitle = 'Flores — Flowers That Never Fade';
export const siteDescription = 'An interactive botanical gallery of six procedural flowers, multilingual declarations of love, music and a final digital bouquet.';
export const shareImage = {
  url: '/flores-share.jpg',
  width: 1200,
  height: 630,
  alt: 'Flores. Flowers that never fade. A luminous pink rose rendered from the original particle geometry.',
};
