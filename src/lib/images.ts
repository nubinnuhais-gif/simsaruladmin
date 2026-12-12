import type { ImageMetadata } from 'astro';

// Everything uploaded through the admin lands in src/assets/uploads.
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/*.{jpg,jpeg,png,webp,avif,gif}',
  { eager: true },
);

/** Turn a path stored in content (e.g. "/src/assets/uploads/cover.jpg") into image metadata. */
export function resolveImage(path?: string): ImageMetadata | undefined {
  if (!path) return undefined;
  const key = path.startsWith('/') ? path : `/${path}`;
  return files[key]?.default;
}
