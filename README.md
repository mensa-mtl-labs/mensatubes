# MensaTubes

A **YouTube-like** web app that gathers videos from **official national Mensa chapter channels** into one searchable catalog. Playback stays on the original platforms (YouTube, etc.); MensaTubes is an index, not a host.

Built with **TanStack Start** (React), **TanStack Router**, and **Tailwind CSS**. Default UI language: **English** (many locales available in the language menu).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Mensa around the world

Open `/world` under the application base path. Use `?area=europe` or
`?country=FR` to share a view. Country totals reflect channel affiliations
in [world.ts](src/data/world.ts), independent of spoken language. Add new
channel names there when extending the JSON catalog. Unassigned channels
remain accessible under Other. International groups have a separate entry.

Map polygons come from [Natural Earth](https://www.naturalearthdata.com/)
via [world-atlas](https://github.com/topojson/world-atlas). They are bundled
with the app and projected locally with D3. No map tiles or API keys are needed.

## Local search

MiniSearch runs in the browser. The first search loads the bundled dictionaries and
builds an in-memory index from the catalog. No API key, account or external search
service is required. Remote thumbnails and playback still need internet access.

Try **IA Varenne** or **Tisseron Serge**. All query terms must match, in any
order. Prefix matching starts at three characters and one edit is allowed from
five characters. Tags and categories use every available translation. Free text
uses the original language and a small alias dictionary in
[local.ts](src/services/search/local.ts).

Use the arrow keys to select a video, Enter to open it and Escape to dismiss
suggestions. Enter without a selection runs the full search with current filters.

For a future Supabase RPC, implement [SearchService](src/services/search/types.ts)
and select it in [createSearchService](src/services/search/index.ts). Apply filters
and sorting before the optional limit. The current build only ships the local
provider. The catalog and video detail pages still use the catalog repository.

## Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Search, discovery and map regression tests (Node 22.13+ or 24) |
| `npm run dev` | Dev server (port 3000) |
| `npm run build` | Production build |
| `npm run build:static` | SPA build + static host prep (`dist/client`) |
| `npm run share` | Offline zip: unzip and double-click `index.html` (no server) |
| `npm run preview` | Vite preview |
| `npm run preview:static` | Serve static `dist/client` locally |

Catalog tools (optional): see `scripts/README.md` (YouTube RSS import).

## Share a copy (no server)

```bash
npm run share
```

Creates **`dist/mensatubes-offline.zip`**. The recipient unzips it and double-clicks **`index.html`** — the app runs in the browser with no install and no local server. YouTube thumbnails and playback still need internet.

Also written as `dist/offline/index.html` if you want to open it yourself first.

## Deploy (GitHub Pages)

SPA under base path **`/mensatubes/`** (`vite.config.ts`).

1. Repo **Settings → Pages → Source: GitHub Actions**
2. Push to `main` (or run **Deploy to GitHub Pages** manually)
3. Site: `https://<user>.github.io/mensatubes/`

Workflow: `.github/workflows/deploy-pages.yml`

### Search engines & AI crawlers (pre-launch)

| Layer | Location |
|-------|----------|
| Meta `noindex, nofollow, …` | `src/routes/__root.tsx` + `src/config/site.ts` |
| `robots.txt` `Disallow: /` | `public/robots.txt` |
| AI bots (GPTBot, ClaudeBot, Google-Extended, CCBot, …) | same `robots.txt` |

`robots.txt` is advisory. To allow Google later without AI trainers: set `allowIndexing = true` in `src/config/site.ts`, allow search bots in `robots.txt`, keep the AI section on `Disallow: /`, redeploy.

Site title / description (English): `src/config/site.ts`.

## Project layout

```
src/
  components/     UI (header, sidebar, video cards, filters…)
  data/           Video catalog, channels, filters
  i18n/
    locales/      UI chrome (TS) — default English
    content/      Catalog categories + tags
      locales/    One JSON per language (lazy-loaded)
  routes/         File-based routes
  config/site.ts  Title, description, indexing flags
public/           Static assets (robots.txt, .nojekyll)
scripts/          RSS import / deploy helpers
```

See `src/i18n/README.md` for UI vs content i18n.

## Stack notes

- Routing: [TanStack Router](https://tanstack.com/router) file routes in `src/routes`
- Styling: [Tailwind CSS v4](https://tailwindcss.com/) (`src/styles.css`, shared `ui-*` classes)
- More: [TanStack Start](https://tanstack.com/start)
