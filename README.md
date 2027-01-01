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

Four settings, explained in [`.env`](.env); a host's own settings win over the file.

| Setting | Does |
|---|---|
| `NEXT_PUBLIC_STATISTICS` | `on` counts visits. `off` asks nothing and sends Google nothing. A change needs a new deployment |
| `NEXT_PUBLIC_GOOGLE_TAG` | Asks visitors, and loads Google Tag Manager for those who say yes |
| `GOOGLE_ANALYTICS_ID` | Counts every page opened, without an address or a cookie (`src/lib/visit.ts`) |
| `GOOGLE_ANALYTICS_SECRET` | What Google wants for that. Only in the host's settings, never in a file. Without it, those pages aren't counted |

Only `binx-lang.org` counts: a copy of the site or `localhost` never does. What visitors are told is the page `/privacy`.

## License

Apache License, Version 2.0: see [LICENSE](LICENSE) and [NOTICE](NOTICE). The BinX name and cat logo are not covered by the license.
