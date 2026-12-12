import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { md } from './site';
import { resolveImage } from './images';

export type Post = CollectionEntry<'blog'>;

/** Published posts, newest first. Drafts show only on the local dev server. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Article Markdown to HTML. Images uploaded through the admin are swapped for optimised files. */
export async function renderPost(body?: string): Promise<string> {
  const html = md(body);
  const tags = html.match(/<img\b[^>]*>/g) ?? [];
  let out = html;
  for (const tag of tags) {
    const src = tag.match(/\bsrc="([^"]+)"/)?.[1];
    const meta = resolveImage(src);
    if (!src || !meta) continue;
    const img = await getImage({ src: meta, width: Math.min(meta.width, 1400), format: 'webp' });
    const next = tag
      .replace(`src="${src}"`, `src="${img.src}" width="${img.attributes.width}" height="${img.attributes.height}" loading="lazy" decoding="async"`);
    out = out.replace(tag, next);
  }
  return out;
}
