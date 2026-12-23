# Self-hosted fonts

BetterPagsanjan serves its fonts from this folder instead of fetching them
from Google at build time (`next/font/google` → `next/font/local`).

Why:

- **Build reliability.** `next/font/google` fetches CSS from Google on every
  cold build. Google sometimes answers with its legacy `/l/font?kit=…&skey=…`
  URLs, which Turbopack's font resolver rejects with
  `next/font/google queries have exactly one entry`. Self-hosting removes
  that network dependency entirely (AGENTS.md §36).
- **Privacy and offline use.** No request to Google is needed to render the
  site, which also keeps the PWA/offline experience self-contained
  (AGENTS.md §19).
- **Performance.** Only the latin subset is shipped.

## Files

| File                      | Family      | Weight    | Subset |
| ------------------------- | ----------- | --------- | ------ |
| `figtree-latin-var.woff2` | Figtree     | 300 – 900 | latin  |
| `inter-latin-var.woff2`   | Inter       | 100 – 900 | latin  |
| `nunito-sans-700.woff2`   | Nunito Sans | 700       | latin  |

`inter-latin-var.woff2` was downloaded from the Google Fonts CSS API (latin
subset) on October 26, 2026. `figtree-latin-var.woff2` was downloaded from
Fontsource (`@fontsource-variable/figtree`, latin variable subset) to match
BetterGov.ph's Figtree + Inter typography. `nunito-sans-700.woff2` was
downloaded from Fontsource (`@fontsource/nunito-sans`, latin 700 static subset)
as the legal, offline-safe geometric fallback behind native `"Avenir Next"` /
`"Avenir"` for the footer wordmark.

## License

All three families are licensed under the SIL Open Font License 1.1:

- Figtree — see `OFL-Figtree.txt`
- Inter — see `OFL-Inter.txt`
- Nunito Sans — see `OFL-Nunito-Sans.txt`

The license files must stay alongside the fonts when they are redistributed.
