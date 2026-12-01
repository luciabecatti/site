// @ts-check
import { defineConfig } from 'astro/config';

/*
 * Deploy target — the only two values to change when the site moves.
 * - User/organisation page (repo named <user>.github.io): BASE = '/'
 * - Project page (any other repo name, e.g. "site"):      BASE = '/<repo>'
 */
const SITE = 'https://luciabecatti.github.io';
const BASE = '/site';

export default defineConfig({
  site: SITE,
  base: BASE,
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    locales: ['en', 'it'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
