import { getCollection, type CollectionEntry } from 'astro:content';

type Dated = { data: { year: number; sortDate: string } };
const newestFirst = (a: Dated, b: Dated) => b.data.sortDate.localeCompare(a.data.sortDate);

export async function getPublications(): Promise<CollectionEntry<'publications'>[]> {
  return (await getCollection('publications')).sort(newestFirst);
}

export async function getConferences(): Promise<CollectionEntry<'conferences'>[]> {
  return (await getCollection('conferences')).sort(newestFirst);
}

/** Groups entries by year, keeping the given order. */
export function byYear<T extends Dated>(entries: T[]): [number, T[]][] {
  const groups = new Map<number, T[]>();
  for (const entry of entries) {
    groups.set(entry.data.year, [...(groups.get(entry.data.year) ?? []), entry]);
  }
  return [...groups];
}

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
