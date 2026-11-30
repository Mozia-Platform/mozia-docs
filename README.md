<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mozia-wordmark-panel.png">
    <img src=".github/assets/mozia-wordmark.png" alt="Mozia" width="320">
  </picture>
</p>

<p align="center">
  <strong>Your Backend. Your Database. Your Hosting.</strong>
</p>

<p align="center">The developer documentation for Mozia Core, its CLI and its SDKs.</p>

---

This repository is the **single source** of Mozia's public documentation: guides, the API
reference, SDK and CLI pages, DevTools, architecture and examples. It describes the upcoming
**Mozia Core 1.2.0** release (not yet published); **1.1.2** is the last published release.

Mozia Core keeps only its operator runbooks and the documentation its tests read (for example
the tested install guide, [`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md));
pages here link to them.

> **Availability.** Not deployed yet. No documentation host has been chosen, and deploying is
> manual only (see [Deployment](#deployment)).

## Development

Requires Node.js 22.

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Checks

```bash
npm run check-claims   # fails on claims that are false for Core 1.1.0, internal codes, private paths
npm run build          # VitePress fails on any dead internal link
```

The CircleCI `checks` job runs both on every pull request, plus a check that every relative
link resolves.

## Structure

| Path | Contents |
| --- | --- |
| `docs/guide/` | Quick starts, concepts, data, auth, files, realtime, deployment, operations, security, scope |
| `docs/api/` | REST API reference |
| `docs/sdks/`, `docs/frameworks/` | SDK, CLI and web-framework pages |
| `docs/architecture/`, `docs/devtools/`, `docs/examples/` | How Mozia works, dashboard debugging tools, worked examples |
| `docs/history/` | Pages about earlier releases, labelled as historical |
| `docs/.vitepress/` | Configuration and the Mozia theme (`theme/brand.css`) |
| `docs/public/` | Brand assets and screenshots |
| `archive/` | Pages removed from the site, kept unbuilt for reference |

## Deployment

The documentation is served at **https://mozia.zossia.com/docs/**, on the same origin as the
website. Build it for that path:

```bash
DOCS_BASE=/docs/ npm run build   # production: assets, links and the sitemap under /docs/
npm run build                    # local preview at /
```

The output is static HTML in `docs/.vitepress/dist`. The website repository
(`Mozia-Platform/mozia-website`, `deploy/`) combines it with the website, adds the server
rules for clean URLs and the docs 404 page, and deploys both together. Nothing deploys on a
push; `.github/workflows/deploy.yml` (GitHub Pages, manual only) is not used for production.

Every page gets a canonical URL, Open Graph and X card tags, a description (its frontmatter
`description`, otherwise its first paragraph) and `TechArticle` and `BreadcrumbList`
structured data. `sitemap.xml` lists every page except the 404 page. In a `/docs/` build,
pages load the website's consent and measurement layer (`/mz/measure.js`), which stays
inactive until a measurement ID is configured.

`sourcePublic` in `docs/.vitepress/config.ts` is the launch switch: while it is `false`, pages
have no "Edit this page on GitHub" link.

## Licence

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). Copyright © 2026 Mokhlas Hussein.
Maintained by Mokhlas Hussein ([@iMokhles](https://github.com/iMokhles)), contact@imokhles.com.
