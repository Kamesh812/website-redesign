# Praxis Holidays — homepage redesign (Vite + React + TypeScript)

Editorial redesign of https://praxisholidays.com/ (layout inspired by Red Dot Tours; no Red Dot code,
text or media used). All copy, prices, links, reviews and SEO metadata are taken from the live site.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server (client-rendered) |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm run build` | type-check → client build → SSR build → **prerender** the homepage into `dist/index.html` |
| `npm run preview` | Serve `dist/` |
| `npm run images` | Regenerate `src/data/images.ts` from `public/images/manifest.json` |

## SEO / rendering
`npm run build` prerenders the full homepage HTML (`src/entry-server.tsx` + `scripts/prerender.mjs`),
and `src/main.tsx` hydrates it. Crawlers and no-JS visitors get every heading, text and link.
`index.html` carries the live title, description, robots, canonical, Open Graph/Twitter tags and the
Yoast JSON-LD **byte-for-byte** as served on 19 Dec 2026.

## Content sources
- `src/data/content.ts` — homepage copy and links (verified against the live DOM).
- `src/data/travel-raw.ts` — "When & Where To Travel" data harvested from the live
  `get_best_time_posts` endpoint (161 tours, 12 months, server order). Re-harvest if tours change.
- Fix vs live: the **Greece** card now links to the Greece (Europe) destination filter
  (the live card points at Sri Lanka). The live site currently lists no Greece tours.

## Media
- `public/images/` — 184 site images downloaded from praxisholidays.com, resized and converted to WebP
  (17.4 MB → 6.6 MB). They are the client's own assets. Some originals are small
  (top-destination photos 296×309, menu thumbnails 103×78, hero photos 1500×800).
- `public/video/hero.(webm|mp4)` — Pexels clip, licence and provenance in `public/video/LICENCE.txt`.
- Fonts are self-hosted via `@fontsource-variable/*` (no Google Fonts request).
- `_downloads/` (git-ignored) keeps the raw downloads for provenance.

## Enquiry form
Mirrors the live Contact Form 7 form #842 (field names, labels, rules, messages, destination list,
reCAPTCHA v2 site key, honeypots) and posts to the same CF7 REST endpoint. **Delivery has not been
tested** (it would send a real enquiry). It can only succeed on a domain the reCAPTCHA key allows
(praxisholidays.com) and if the WordPress REST API accepts the request from that origin.
To test: deploy to the real domain/staging that the key allows, send one clearly-marked test enquiry
with Praxis's agreement, and confirm it arrives in enquiry@praxisholidays.com.

## Troubleshooting: blank / white page
- Always open the site through Vite: `npm run dev` (then the printed http://localhost:5173/), or
  `npm run build` followed by `npm run preview` (http://localhost:4173/). Opening `index.html` directly,
  or with a static server such as Live Server, cannot run `src/main.tsx`; the page then shows a short
  "how to run" note instead of the site.
- If `npm run dev` fails with "Cannot find native binding" / `@rolldown/binding-win32-x64-msvc`, the
  Windows build tools are missing from `node_modules`. Fix: delete `node_modules` and run `npm install`
  on Windows (do not install dependencies from WSL/Linux into this folder).
