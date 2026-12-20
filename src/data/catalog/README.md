# Catalog data (JSON)

Source of truth for the SPA catalog, loaded by `src/services/catalog`.

### Similar videos (POC 0.6)

Use the optional `speakers` array for confirmed full names, with consistent spelling across talks.
The local ranker in `src/data/recommendations.ts` compares speakers, topic tags, title words and
categories. Language boosts related results. Each selection lowers the priority of further
matches from that channel and country. No viewing history or external service is used.
Mirrors are detected by ID, URL or normalized title. Different edits and translations may
still appear separately.

| File | Content |
|------|---------|
| `videos.json` | Full video list (`Video[]`) |
| `channels.json` | Channel logos & YouTube URLs (`ChannelMeta[]`) |

Channel pages use the affiliations in `../world.ts` and website links in
`../channelProfile.ts`. Check the [Mensa International directory](https://www.mensa.org/national-groups/)
when adding a national group. Regional groups, foundations and youth programs
can override the website and introduction using their exact catalog name.
Introductions are localized summaries by group type. The video totals, known
duration, languages and most frequent topics are calculated from the full
channel catalog before applying the visitor's filters.

## App wiring

```
UI / routes  →  services/catalog  →  jsonCatalogRepository  →  these files
                                    →  apiCatalogRepository  →  HTTP (future)
```

Switch source via env (see `.env.example`):

```env
VITE_CATALOG_SOURCE=json   # default
# VITE_CATALOG_SOURCE=api
# VITE_CATALOG_API_URL=https://api.example.com/v1
```

## Updating data

Prefer the full channel sync (writes this folder + `pipeline` status):

```bash
python scripts/sync_channel.py --channel "Mensa France"
python scripts/sync_channel.py --channel "Mensa France" --retry-degraded
python scripts/sync_channel.py --channel "Mensa France" --retry-failed
python scripts/export_catalog_json.py   # status report
```

### `pipeline` field

After sync, each video may include:

```json
"pipeline": {
  "status": "ok" | "degraded" | "failed",
  "updatedAt": "…",
  "steps": {
    "metadata":   { "status": "…", "code": "…", "detail": "…", "meta": {} },
    "thumbnails": { "status": "…" },
    "transcript": { "status": "…" },
    "classify":   { "status": "…" }
  }
}
```

- **ok** — step succeeded fully  
- **degraded** — usable result, but lower quality (e.g. no captions → Gemini brief)  
- **failed** — step failed; retry later  
- **skipped** — not run  

Overall `pipeline.status` is the worst step (`failed` > `degraded` > `ok`).
