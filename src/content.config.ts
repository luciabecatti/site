import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { orcidLoader } from './lib/orcid';
import { site } from './site';

/** Both lists come from ORCID (src/lib/orcid.ts); nothing is entered by hand. */
const work = z.object({
  title: z.string(),
  authors: z.array(z.string()),
  venue: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
  year: z.number().int(),
  sortDate: z.string(),
  doi: z.string().optional(),
  url: z.string().url().optional(),
  type: z.string(),
  conference: z.boolean(),
});

const publications = defineCollection({
  loader: orcidLoader({ orcid: site.orcidId, conference: false }),
  schema: work,
});

const conferences = defineCollection({
  loader: orcidLoader({ orcid: site.orcidId, conference: true }),
  schema: work,
});

export const collections = { publications, conferences };
