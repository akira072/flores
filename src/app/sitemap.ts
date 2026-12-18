import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return siteOrigin ? [{ url: new URL('/', siteOrigin).href }] : [];
}
