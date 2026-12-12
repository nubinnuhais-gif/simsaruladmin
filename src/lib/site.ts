import { marked } from 'marked';
import settings from '../content/pages/settings.json';

export const SITE = 'https://www.simsarulhaq.com';
export { settings };

export const absolute = (path: string) => new URL(path, SITE).href;

/** Markdown block (paragraphs, lists) to HTML. Content comes from our own repo. */
export const md = (src?: string) => (src ? (marked.parse(src.trim(), { async: false }) as string) : '');

export const mailto = (email: string) => `mailto:${email}`;

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubeId = (value: string) => {
  const m = value.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : value.trim();
};
