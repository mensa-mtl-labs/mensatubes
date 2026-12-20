# Internationalization

## Two layers

| Layer | Location | Format | Loaded |
|-------|----------|--------|--------|
| **UI chrome** | `locales/*.ts` | TypeScript dicts | All languages (small) |
| **Catalog content** | `content/locales/{lang}.json` | JSON per language | **Only active language** (+ English fallback) |

UI = buttons, menus, filters, empty states.  
Content = **category** and **tag** labels for the video catalog.

## Why JSON content packs?

1. **Not hardcoded in TS** — same shape can later come from an API:
   `GET /api/content/{lang}.json`
2. **One file per language** — most users stay on a single language; we only load that pack.
3. **Tags are shared English ids** (`artificial-intelligence`) so FR/DE videos still share one filter key; labels are translated in each JSON.

## Content file shape

`content/locales/en.json` (and `fr.json`, …):

```json
{
  "categories": {
    "Tech": "Tech",
    "Evenement": "Event"
  },
  "tags": {
    "artificial-intelligence": "Artificial intelligence",
    "algorithmic-bias": "Algorithmic bias"
  }
}
```

- **Category ids** on videos: `Conference`, `Psychologie`, `Sciences`, `Evenement`, `Tech`, `Logique`
- **Tag ids** on videos: English kebab-case only

## Runtime API

```ts
const { lang, t, tCategory, tTag, contentReady } = useI18n()

t('filters')                 // UI
tCategory('Tech')            // from content/locales/{lang}.json
tTag('artificial-intelligence')
```

Loaders: `content/loaders.ts` → swap for `fetch()` when the API exists.  
Ids / aliases: `content/registry.ts` (no labels).

## Regenerating JSON from a bulk export

If you maintain a spreadsheet or Gemini dump:

```bash
python scripts/export_content_json.py   # only if migrating from old TS maps
```

Prefer editing JSON files (or API) directly going forward.

## Video model

```ts
categories: string[]  // category ids
tags?: string[]       // English tag ids
```
