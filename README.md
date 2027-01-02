# BinX website

The BinX website, published at **https://binx-lang.org**: landing page, documentation, playground, packages, roadmap, changelog, ideas, security and about pages, with a ⌘K command palette and light and dark themes. Next.js (App Router), Tailwind CSS.

```sh
npm install
npm run dev     # http://localhost:2999, on your own computer
```

Its content comes from the other BinX repositories. `npm run dev` and `npm run build` first copy it into `content/` (`scripts/sync-content.mjs`) when `binx/` and `editors/` are checked out next to this folder. **Commit `content/` after changing the docs or examples**: hosts that clone only this repository, like Vercel, build from that copy. `npm run sync` copies without building.

The BinX samples on the home page are written as ``bx`...` `` in `src/app/page.tsx`. `npm run check:code` compiles each one with `binx` (on `PATH`, or `BINX=/path/to/binx`), so a sample the compiler refuses can't ship: run it in CI next to `npm run lint`. Package samples get a `binx.json` with `github.com/binx-packages/<name>@main`, as their `binx add` line says (network needed); `BINX_PACKAGES=/path/to/folders` uses local checkouts instead. Photo credits are in `public/images/CREDITS.md`.

The copy holds:

| Reads | For |
|---|---|
| `content/docs/*.md`, `CHANGELOG.md`, `IDEAS.md`, `SECURITY.md` (from `../binx`) | The docs, roadmap, changelog, ideas and security pages (rendered and searched from the markdown) |
| `content/grammar/` (from `../editors/binx-grammar/`) | Highlighting BinX code |
| `content/examples/` (from `../binx/examples/`) | The playground's and Science page's examples |
| `public/playground/binx.wasm` | The playground's checker, formatter and interpreter, built from the compiler (see `../binx/wasm/`) |

## Counting visits

Two settings, explained in [`.env`](.env); a host's own settings win over the file.

| Setting | Does |
|---|---|
| `NEXT_PUBLIC_STATISTICS` | `on` counts visits. `off` shows no notice and sends Google nothing. A change needs a new deployment |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | The site's number at Google Analytics |

Visitors are told, and can turn it off (`src/lib/statistics.ts`). Beside pages, these are counted: `copy_install`, `download`, `open_github`, `run_code`.

Only `binx-lang.org` counts: a copy of the site or `localhost` never does. What visitors are told is the page `/privacy`.

On Vercel, its Web Analytics counts pages too (`src/components/visits.tsx`), for the same visitors: no cookies, and never what comes after `#` or `?` in an address, but for `utm_...`. It has to be enabled in the project's Analytics tab.

## The map of places

`/places` shows the cities people visited from. They're kept, with the number of visits from each (`visits`, shown nowhere), in a SQLite database at Turso (`src/lib/places-db.ts`), with two settings that only the host has: `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Without them the map shows `src/lib/places.json`. That file is also where cities are added by hand. To take a city off the map: `delete from places where city = '...'`.

## License

Apache License, Version 2.0: see [LICENSE](LICENSE) and [NOTICE](NOTICE). The BinX name and cat logo are not covered by the license.
