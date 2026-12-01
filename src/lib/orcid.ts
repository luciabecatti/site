/**
 * Publications and conference papers, read from the public ORCID API at build time.
 *
 * ORCID gives the list of works and their type. Their metadata is uneven (some records carry
 * a contributor list, others only a BibTeX citation, some neither), so works with a DOI are
 * completed from Crossref, which has the journal, volume, pages and full author list.
 *
 * If ORCID cannot be reached the build fails on purpose: GitHub Pages then keeps serving the
 * last good version instead of publishing a site with empty lists.
 */
import type { Loader } from 'astro/loaders';

const ORCID_API = 'https://pub.orcid.org/v3.0';
const CROSSREF_API = 'https://api.crossref.org/works';
const HEADERS = { Accept: 'application/json', 'User-Agent': 'personal-site-build (Astro)' };

/** ORCID work types listed on the Conferences page; every other type goes to Publications. */
const CONFERENCE_TYPES = new Set([
  'conference-paper',
  'conference-abstract',
  'conference-poster',
  'conference-presentation',
  'conference-output',
]);

export interface Work {
  title: string;
  authors: string[];
  venue?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  year: number;
  /** yyyy-mm-dd, missing parts as 00: used to sort newest first. */
  sortDate: string;
  doi?: string;
  url?: string;
  type: string;
  conference: boolean;
}

/* ─── ORCID ─────────────────────────────────────────────────────────────── */

interface OrcidValue { value: string }
interface OrcidWork {
  'put-code': number;
  type: string;
  title: { title: OrcidValue };
  'journal-title'?: OrcidValue | null;
  'publication-date'?: { year?: OrcidValue | null; month?: OrcidValue | null; day?: OrcidValue | null } | null;
  url?: OrcidValue | null;
  'external-ids'?: { 'external-id': { 'external-id-type': string; 'external-id-value': string }[] } | null;
  contributors?: { contributor: { 'credit-name'?: OrcidValue | null }[] } | null;
  citation?: { 'citation-type': string; 'citation-value': string } | null;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json() as Promise<T>;
}

async function fetchOrcidWorks(orcid: string): Promise<OrcidWork[]> {
  const summary = await getJson<{ group: { 'work-summary': { 'put-code': number }[] }[] }>(
    `${ORCID_API}/${orcid}/works`,
  );
  // one work per group: ORCID groups duplicates of the same work, the first is the preferred one
  const codes = summary.group.map((g) => g['work-summary'][0]['put-code']);
  const works: OrcidWork[] = [];
  for (let i = 0; i < codes.length; i += 100) {
    const bulk = await getJson<{ bulk: { work?: OrcidWork }[] }>(
      `${ORCID_API}/${orcid}/works/${codes.slice(i, i + 100).join(',')}`,
    );
    works.push(...bulk.bulk.flatMap((b) => (b.work ? [b.work] : [])));
  }
  return works;
}

/* ─── Crossref ──────────────────────────────────────────────────────────── */

interface CrossrefWork {
  'container-title'?: string[];
  volume?: string;
  issue?: string;
  page?: string;
  'article-number'?: string;
  author?: { given?: string; family?: string; name?: string }[];
}

async function fetchCrossref(doi: string): Promise<CrossrefWork | undefined> {
  try {
    const { message } = await getJson<{ message: CrossrefWork }>(`${CROSSREF_API}/${encodeURIComponent(doi)}`);
    return message;
  } catch (err) {
    console.warn(`[orcid] Crossref has no record for ${doi}: ${(err as Error).message}`);
    return undefined;
  }
}

/* ─── Helpers ───────────────────────────────────────────────────────────── */

/** "Carlo Alberto" → "C. A." */
const initials = (given: string) =>
  given
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => part.split('-').map((p) => `${p[0].toUpperCase()}.`).join('-'))
    .join(' ');

/** Any author form → "Family, G." */
function formatAuthor(name: string): string {
  const trimmed = name.trim();
  if (trimmed.includes(',')) {
    const [family, given = ''] = trimmed.split(',').map((s) => s.trim());
    return given ? `${family}, ${initials(given)}` : family;
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return trimmed;
  return `${parts.at(-1)}, ${initials(parts.slice(0, -1).join(' '))}`;
}

/** Reads `key = {value}` fields from a BibTeX entry. */
function parseBibtex(bib: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const match of bib.matchAll(/(\w+)\s*=\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
    fields[match[1].toLowerCase()] = match[2].replace(/[{}]/g, '').replace(/\s+/g, ' ').replace(/\s+:\s*/g, ': ').trim();
  }
  return fields;
}

const cleanPages = (pages?: string) => pages?.replace(/-{1,2}/g, '–');
const pad = (v?: OrcidValue | null) => (v?.value ?? '0').padStart(2, '0');

async function toWork(w: OrcidWork): Promise<Work> {
  const ids = w['external-ids']?.['external-id'] ?? [];
  const doi = ids.find((id) => id['external-id-type'] === 'doi')?.['external-id-value'];
  const bib = w.citation?.['citation-type'] === 'bibtex' ? parseBibtex(w.citation['citation-value']) : {};
  const crossref = doi ? await fetchCrossref(doi) : undefined;

  const authors =
    crossref?.author?.map((a) => (a.family ? formatAuthor(`${a.family}, ${a.given ?? ''}`) : (a.name ?? ''))).filter(Boolean) ??
    w.contributors?.contributor.map((c) => c['credit-name']?.value ?? '').filter(Boolean).map(formatAuthor) ??
    [];
  const fallbackAuthors = bib.author ? bib.author.split(/\s+and\s+/).map(formatAuthor) : [];

  const date = w['publication-date'];
  const year = Number(date?.year?.value ?? bib.year ?? 0);

  return {
    title: w.title.title.value,
    authors: authors.length ? authors : fallbackAuthors,
    venue: crossref?.['container-title']?.at(-1) ?? w['journal-title']?.value ?? bib.booktitle ?? bib.journal,
    volume: crossref?.volume ?? bib.volume,
    issue: crossref?.issue ?? bib.number,
    pages: cleanPages(crossref?.page ?? crossref?.['article-number'] ?? bib.pages),
    year,
    sortDate: `${year}-${pad(date?.month)}-${pad(date?.day)}`,
    doi,
    url: doi ? `https://doi.org/${doi}` : (w.url?.value ?? undefined),
    type: w.type,
    conference: CONFERENCE_TYPES.has(w.type),
  };
}

/* ─── Loader ────────────────────────────────────────────────────────────── */

let cache: Promise<{ id: string; work: Work }[]> | undefined;

/** Fetches once per build and shares the result between the two collections. */
function loadAll(orcid: string) {
  cache ??= fetchOrcidWorks(orcid).then((works) =>
    Promise.all(works.map(async (w) => ({ id: String(w['put-code']), work: await toWork(w) }))),
  );
  return cache;
}

export function orcidLoader(options: { orcid: string; conference: boolean }): Loader {
  return {
    name: 'orcid-loader',
    load: async ({ store, parseData, logger }) => {
      const all = await loadAll(options.orcid);
      const works = all.filter(({ work }) => work.conference === options.conference);
      store.clear();
      for (const { id, work } of works) {
        const data = await parseData({ id, data: { ...work } });
        store.set({ id, data });
      }
      logger.info(`${works.length} ${options.conference ? 'conference papers' : 'publications'} from ORCID ${options.orcid}`);
    },
  };
}
