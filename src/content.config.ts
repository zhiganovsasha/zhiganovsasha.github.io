import { defineCollection } from 'astro:content';
// `z` moved out of `astro:content` in Astro 7: the old export is deprecated
// and disappears in Astro 8, so the schema library comes from `astro/zod`.
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const PHOTO_COLLECTION_SLUGS = [
  'street',
  'portraits',
  'landscape',
  'architecture',
  'reportage',
  'mobile',
  'film',
] as const;

export type PhotoCollectionSlug = (typeof PHOTO_COLLECTION_SLUGS)[number];

export interface PhotoCollectionMeta {
  slug: PhotoCollectionSlug;
  title: string;
  description: string;
  coverCode?: string;
}

export const PHOTO_COLLECTIONS: PhotoCollectionMeta[] = [
  {
    slug: 'street',
    title: 'Street',
    description:
      'Everyday urban geometry, fleeting encounters, and public space observed across cities and transit.',
    coverCode: 'AZ-PH-0120',
  },
  {
    slug: 'portraits',
    title: 'Portraits',
    description:
      'Direct portraits of people in working environments, backstage rooms, and winter aprons.',
    coverCode: 'AZ-PH-0044',
  },
  {
    slug: 'landscape',
    title: 'Landscape',
    description:
      'Wide atmospheric horizons, snowfields, industrial runways, and open terrain under changing light.',
    coverCode: 'AZ-PH-0144',
  },
  {
    slug: 'architecture',
    title: 'Architecture',
    description:
      'Structural surfaces, engineered forms, aviation fuselages, and civic geometry.',
    coverCode: 'AZ-PH-0023',
  },
  {
    slug: 'reportage',
    title: 'Reportage',
    description:
      'Live field documentation from press runs, cultural gatherings, and operational stages.',
    coverCode: 'AZ-PH-0054',
  },
  {
    slug: 'mobile',
    title: 'Mobile',
    description:
      'Immediate pocket-camera observations captured on the move without setup.',
    coverCode: 'AZ-PH-0108',
  },
  {
    slug: 'film',
    title: 'Film',
    description:
      'Monochrome and grain-driven frames focused on contrast, texture, and nocturnal light.',
    coverCode: undefined,
  },
];

export interface PhotoSeriesMeta {
  slug: string;
  collection: PhotoCollectionSlug;
  title: string;
  year?: string;
  description?: string;
  collapsedByDefault?: boolean;
}

export const PHOTO_SERIES: PhotoSeriesMeta[] = [
  {
    slug: 'grandpa',
    collection: 'portraits',
    title: 'Grandpa',
    collapsedByDefault: true,
  },
  {
    slug: 'against-everyone',
    collection: 'reportage',
    title: 'Against Everyone',
    year: '2019',
    description:
      "On March 10, 2019, a rally against the isolation of the Russian internet took place in Moscow. Arriving an hour and a half before it began, I noticed a man in a coat and a Pornhub T-shirt arguing with someone. My photographer's instinct told me something interesting might come out of it. I followed him for 40 minutes. In that time, we danced, fell, walked against the crowd, and never exchanged a single word. My subject left before the rally even started.",
    collapsedByDefault: true,
  },
];

const photos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/photos' }),
  schema: z.object({
    code: z.string().min(1),
    slug: z.string().regex(/^az-ph-\d{4}$/),
    order: z.number().int().positive(),
    series: z.string().optional(),
    seriesOrder: z.number().int().positive().optional(),
    alt: z.string().min(5),
    year: z.string().optional(),
    location: z.string().optional(),
    collections: z.array(z.enum(PHOTO_COLLECTION_SLUGS)).min(1),
    featured: z.boolean().default(false),
    thumbSrc: z.string(),
    thumbWidth: z.number().int().positive(),
    thumbHeight: z.number().int().positive(),
    fullSrc: z.string(),
    fullWidth: z.number().int().positive(),
    fullHeight: z.number().int().positive(),
  }),
});

export const collections = { photos };
