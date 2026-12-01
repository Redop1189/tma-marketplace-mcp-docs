# TMA Marketplace MCP: docs site

The public documentation site for **TMA Marketplace MCP**, The Media Ant's connector for Claude, ChatGPT and other MCP apps. Plain HTML, CSS and a little JavaScript, served by **GitHub Pages**.

## What's here

```
index.html            Landing page
docs/                 Docs: Start · Guides · Reference · Operate (20 pages)
assets/site.css       Design (The Media Ant theme: #4E3BC9, Plus Jakarta Sans + Inter; light/dark)
assets/site.js        Theme toggle, copy buttons, mobile menu, search (Ctrl/⌘ + K)
assets/search-index.js  Generated search index
404.html              Shown for unknown addresses
.nojekyll             Tells GitHub Pages to serve files as they are
tools/build.mjs       Content + layout for every page; regenerates the HTML
```

## Edit a page

1. Change the text in `tools/build.mjs` (each page is a `page({...})` block; shared facts such as the connector URL are at the top).
2. Rebuild: `node tools/build.mjs`
3. Preview: open `index.html` in a browser, or run any static server in this folder.
4. Commit and push. GitHub Pages updates within a minute or two.

Design changes go in `assets/site.css`.

## Deploy with GitHub Pages (one-time)

1. Create a GitHub repository (for example `tma-marketplace-mcp-docs`) and push this folder to its `main` branch.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. The site appears at `https://<github-user-or-org>.github.io/<repo-name>/`.
4. Optional: **Settings → Pages → Custom domain** (e.g. `mcp-docs.themediaant.com`) and add the DNS record GitHub shows.

All links are relative, so the site works at the project address or on a custom domain.
