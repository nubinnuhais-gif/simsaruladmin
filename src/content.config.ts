import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const categories = ['Brand storytelling', 'Campaign', 'Film', 'Social', 'Product & process', 'Other'] as const;

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    // Basics
    title: z.string(),
    client: z.string(),
    year: z.number().int().optional(),
    category: z.enum(categories),
    role: z.array(z.string()).min(1),
    tags: z.array(z.string()).max(5).default([]),
    summary: z.string().max(160),
    campaignLine: z.string().optional(),
    // Media
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    coverStyle: z.enum(['blue', 'ink', 'lime']).default('blue'),
    mediaStyle: z.enum(['photo', 'screens']).default('photo'),
    galleryHeading: z.string().optional(),
    galleryAfter: z.string().optional(),
    video: z.string().optional(),
    gallery: z
      .array(z.object({ image: z.string(), alt: z.string(), caption: z.string().optional() }))
      .max(12)
      .default([]),
    // Story
    format: z.string().optional(),
    channels: z.string().optional(),
    lead: z.string().optional(),
    intention: z.string().optional(),
    insight: z.string().optional(),
    idea: z.string().optional(),
    sections: z.array(z.object({ heading: z.string(), body: z.string() })).default([]),
    contribution: z.string().optional(),
    thinking: z.string().optional(),
    results: z.array(z.object({ label: z.string(), value: z.string() })).max(4).default([]),
    credits: z.array(z.object({ name: z.string(), role: z.string() })).default([]),
    // Publishing
    featured: z.boolean().default(false),
    order: z.number(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    shareImage: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().max(160),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    tags: z.array(z.string()).max(5).default([]),
    draft: z.boolean().default(false),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    shareImage: z.string().optional(),
  }),
});

export const collections = { work, blog };
