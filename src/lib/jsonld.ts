import type { CollectionEntry } from 'astro:content';
import { absolute, youtubeThumb } from './site';

export function postJsonLd(post: CollectionEntry<'blog'>, image?: string): object {
  const d = post.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: d.title,
    description: d.seoDescription ?? d.summary,
    datePublished: d.date.toISOString().slice(0, 10),
    url: absolute(`/blog/${post.id}/`),
    ...(image ? { image: absolute(image) } : {}),
    author: { '@type': 'Person', name: 'Simsarul Haq', url: absolute('/') },
    keywords: d.tags.join(', '),
  };
}

export function projectJsonLd(project: CollectionEntry<'work'>): object[] {
  const d = project.data;
  const url = absolute(`/projects/${project.id}/`);
  const out: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: d.title,
      description: d.seoDescription ?? d.summary,
      url,
      ...(d.year ? { dateCreated: String(d.year) } : {}),
      creator: { '@type': 'Person', name: 'Simsarul Haq', url: absolute('/') },
      ...(d.client && d.client !== 'Personal project' ? { sourceOrganization: { '@type': 'Organization', name: d.client } } : {}),
      keywords: d.tags.join(', '),
    },
  ];
  if (d.video) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: d.title,
      description: d.summary,
      thumbnailUrl: youtubeThumb(d.video),
      embedUrl: `https://www.youtube-nocookie.com/embed/${d.video}`,
      contentUrl: `https://www.youtube.com/watch?v=${d.video}`,
    });
  }
  return out;
}
