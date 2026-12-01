# Lucia Becatti — personal site

Portfolio of Lucia Becatti, Ph.D. student in Computer Science at the University of Milan.
Three pages (Home, Publications, Conferences) in English and Italian.

Built with [Astro](https://astro.build) as a static site: no server, no database.
The visual style follows the MIPSlab site of the Department of Computer Science (Lato, square
corners, the lab's seven-colour gradient as the only accent, colour vision deficiency simulator).

## Develop

Requires Node 22 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Where things are

| What | File |
| --- | --- |
| Name, email, phone, ORCID, LinkedIn, CV file | `src/site.ts` |
| ORCID iD (source of publications and conferences) | `src/site.ts` (`orcidId`) |
| How ORCID data is read | `src/lib/orcid.ts` |
| All interface text, English and Italian | `src/i18n/ui.ts` |
| Portrait | `src/assets/photo.png` (resized at build time) |
| CV | `public/cv.pdf` |
| Colours, fonts, spacing | `src/styles/tokens.css` |

### Publications and conferences come from ORCID

Nothing is entered by hand. At build time `src/lib/orcid.ts` reads the public ORCID record
and sorts every work, newest first:

- ORCID types `conference-paper`, `conference-abstract`, `conference-poster`,
  `conference-presentation` → **Conferences**;
- every other type (journal articles, book chapters, …) → **Publications**.

Works with a DOI are completed from Crossref (journal, volume, pages, authors); the others
use what ORCID has, including the BibTeX citation the UniMi IRIS repository attaches.

To add, fix or remove a work, Lucia edits her ORCID profile; the site changes at the next
build. If ORCID cannot be reached the build fails on purpose, and GitHub Pages keeps serving
the previous version.

### URLs

| Page | English | Italian |
| --- | --- | --- |
| Home | `/` | `/it/` |
| Publications | `/publications/` | `/it/pubblicazioni/` |
| Conferences | `/conferences/` | `/it/conferenze/` |

## Deploy to GitHub Pages (to do)

Deployment is not set up yet. To publish:

1. **Set the address** in `astro.config.mjs`:
   - repository named `<user>.github.io` → `SITE = 'https://<user>.github.io'`, `BASE = '/'`
   - any other repository name, e.g. `site` → `SITE = 'https://<user>.github.io'`, `BASE = '/site'`
2. **Add the workflow** as `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]
     schedule:
       - cron: '0 6 * * 1'   # every Monday: picks up new works from ORCID
     workflow_dispatch:

   permissions:
     contents: read
     pages: write
     id-token: write

   concurrency:
     group: pages
     cancel-in-progress: true

   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: withastro/action@v4
           with:
             node-version: 22

     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       steps:
         - id: deployment
           uses: actions/deploy-pages@v4
   ```
3. In the repository on GitHub: **Settings → Pages → Source: GitHub Actions**.
4. Push to `main`.
