import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const https = z.string().url().refine(s=>new URL(s).protocol==='https:', 'HTTPS only');
const media = z.discriminatedUnion('type',[
 z.object({type:z.literal('dopa'),source:z.literal('https://dopa-drill.tanosix.com/'),credit:z.string().min(1)}),
 z.object({type:z.literal('mapgen4'),source:z.literal('https://www.redblobgames.com/maps/mapgen4/'),credit:z.string().min(1)}),
 z.object({type:z.literal('monkey'),source:https,credit:z.string().min(1)}),
 z.object({type:z.literal('avatar'),source:z.literal('https://humation.app/avatar'),credit:z.string().min(1)}),
 z.object({type:z.literal('rhythm'),source:z.literal('https://strudel.cc/workshop/getting-started/'),credit:z.string().min(1)}),
 z.object({type:z.literal('gallery'),layout:z.literal('sequence').optional(),images:z.array(z.object({url:https,previewUrl:https.optional(),alt:z.string().min(1),credit:z.string().min(1),rights:z.string().min(1),rightsUrl:https.optional(),source:https,dimensions:z.tuple([z.number().int().positive(),z.number().int().positive()]).optional()})).min(1).max(8)}),
 z.object({type:z.literal('film'),url:https,poster:https,credit:z.string().min(1),rights:z.string().min(1),rightsUrl:https,source:https,duration:z.number().positive()}),
 z.object({type:z.literal('youtube'),id:z.string().regex(/^[A-Za-z0-9_-]{11}$/),credit:z.string(),source:https}),
 z.object({type:z.literal('audio'),url:https,localUrl:z.string().regex(/^\/media\/[A-Za-z0-9_-]+\.ogg$/).optional(),credit:z.string().min(1),source:https,rights:z.string().min(1),rightsUrl:https.optional(),duration:z.number().positive().optional()}),
 z.object({type:z.literal('fireflies'),source:z.literal('https://ncase.me/fireflies/'),credit:z.string().min(1),rights:z.string(),rightsUrl:https}),
 z.object({type:z.literal('mechanism'),model:z.literal('lead-rotation'),source:https,credit:z.string().min(1)}),
 z.object({type:z.literal('pattern'),source:https,credit:z.string().min(1)}),
 z.object({type:z.literal('quote'),text:z.string().min(1).max(300),credit:z.string(),source:https,rights:z.string(),question:z.string().max(220).optional(),answer:z.string().max(350).optional()})
]);
const entries = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/entries' }),
  schema: z.object({
    title: z.string(), description: z.string(), kind: z.string(), date: z.coerce.date(),
    teaser: z.string().max(240).optional(),
    format: z.string().optional(), sourceLabel: z.string().optional(),
    tags: z.array(z.string()).default([]), checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    originPost: z.object({url:z.string().regex(/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/\d{1,24}$/),summary:z.string().min(1).max(300),branches:z.array(z.object({title:z.string().min(1),note:z.string().min(1).max(350),url:https,action:z.string().min(1)})).min(2).max(5)}).optional(),
    media: media.optional(), creator: z.string().optional(), language: z.string().optional(), access: z.string().optional(), originalDate: z.string().optional(), verification: z.string().optional(), priority: z.number().int().default(0), edition: z.number().int().nonnegative().default(0), demo: z.object({url:https,label:z.string()}).optional(),
    color: z.enum(['yellow','pink','blue','green','purple','paper']),
    art: z.enum(['book','ice','planet','robot','curtain','laugh','thought','misc']),
    draft: z.boolean().default(true), featured: z.boolean().default(false),
    sources: z.array(z.object({ title: z.string(), url: https })).default([])
  }).refine(d=>d.draft||Boolean(d.teaser&&d.sources.length&&d.sourceLabel&&d.format&&d.checked&&d.creator?.trim()&&d.language?.trim()&&d.access?.trim()),{message:'Published picks require teaser, format, sourceLabel, checked, source URL, creator, language and access'}).refine(d=>d.draft||d.edition<43||Boolean(d.originPost&&d.verification?.trim()&&d.originPost.branches.every(b=>d.sources.some(s=>s.url===b.url))&&new Set(d.originPost.branches.map(b=>b.url)).size===d.originPost.branches.length),{message:'New editions require sourced public origin and distinct branches'})
});
export const collections = { entries };
