# BinX website

The BinX website: landing page, documentation, playground, packages, roadmap, changelog, ideas, security and about pages, with a ⌘K command palette and light and dark themes. Next.js (App Router), Tailwind CSS.

```sh
npm install
npm run dev     # http://localhost:2999
```

It reads content from its sibling folders in the BinX workspace, so keep them side by side:

| Reads | For |
|---|---|
| `../docs/*.md`, `../CHANGELOG.md`, `../IDEAS.md`, `../SECURITY.md` | The docs, roadmap, changelog, ideas and security pages (rendered and searched from the markdown) |
| `../editors/binx-grammar/` | Highlighting BinX code |
| `../compiler/examples/` | The playground's examples |
| `public/playground/binx.wasm` | The playground's checker, formatter and interpreter, built from the compiler (see `../compiler/wasm/`) |
