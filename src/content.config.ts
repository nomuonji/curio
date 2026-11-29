import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const entries = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/entries' }),
  schema: z.object({
    title: z.string(), description: z.string(), kind: z.string(), date: z.coerce.date(),
    teaser: z.string().max(240).optional(),
    color: z.enum(['yellow','pink','blue','green','purple','paper']),
    art: z.enum(['book','ice','planet','robot','curtain','laugh','thought','misc']),
    draft: z.boolean().default(true), featured: z.boolean().default(false),
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).default([])
  })
});
export const collections = { entries };
