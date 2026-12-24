import type {MetadataRoute} from 'next';
import {SITE} from '../lib/site';
import {livePublishedPosts, liveWorkCases} from '../lib/studio/published';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [publishedPosts, contributions] = await Promise.all([
    livePublishedPosts(),
    liveWorkCases(),
  ]);
  const latestPost = publishedPosts[0];
  const latestPostDate = latestPost
    ? new Date(`${latestPost.updatedAt}T00:00:00Z`)
    : new Date('2026-11-08T00:00:00Z');

  const staticRoutes: MetadataRoute.Sitemap = [
    {url: SITE.url, lastModified: latestPostDate, changeFrequency: 'daily', priority: 1.0},
    {url: `${SITE.url}/blog`, lastModified: latestPostDate, changeFrequency: 'daily', priority: 0.9},
    {url: `${SITE.url}/work`, lastModified: latestPostDate, changeFrequency: 'monthly', priority: 0.9},
    {url: `${SITE.url}/security`, lastModified: new Date('2026-12-16T00:00:00Z'), changeFrequency: 'monthly', priority: 0.9},
    {url: `${SITE.url}/community`, lastModified: new Date('2026-12-16T00:00:00Z'), changeFrequency: 'monthly', priority: 0.8},
    {url: `${SITE.url}/speaking`, lastModified: latestPostDate, changeFrequency: 'monthly', priority: 0.8},
    {url: `${SITE.url}/disclaimer`, changeFrequency: 'yearly', priority: 0.3},
    {url: `${SITE.url}/about`, lastModified: latestPostDate, changeFrequency: 'monthly', priority: 0.9},
    {url: `${SITE.url}${SITE.llms}`, lastModified: latestPostDate, changeFrequency: 'daily', priority: 0.7},
    {url: `${SITE.url}${SITE.llmsFull}`, lastModified: latestPostDate, changeFrequency: 'daily', priority: 0.7},
  ];

  const postRoutes: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
    url: `${SITE.url}/blog/${post.slug}`,
    lastModified: new Date(`${post.updatedAt}T00:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const workRoutes: MetadataRoute.Sitemap = contributions.map((c) => ({
    url: `${SITE.url}/work/${c.slug}`,
    lastModified: latestPostDate,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...postRoutes, ...workRoutes];
}
