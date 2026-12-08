import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    unit: z.string(),
    order: z.number(),
    duration: z.number().describe('Tahmini okuma süresi (dakika)'),
    level: z.enum(['Temel', 'Orta', 'İleri']).default('Temel'),
    objectives: z.array(z.string()).default([]),
  }),
});

export const collections = { lessons };
