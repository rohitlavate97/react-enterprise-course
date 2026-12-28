import type { MetadataRoute } from 'next';
import { siteUrl } from '@/shared/lib/site';
import { getAllSlugs, getCategories } from '@/features/catalogue/server';

/** /sitemap.xml, built from the same cached catalogue as the pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [slugs, categories] = await Promise.all([getAllSlugs(), getCategories()]);
  return [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, changeFrequency: 'daily', priority: 0.8 },
    ...categories.map((c) => ({
      url: `${base}/c/${c.id}`,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    })),
    ...slugs.map((slug) => ({
      url: `${base}/products/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];
}
