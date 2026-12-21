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
reference, SDK and CLI pages, DevTools, architecture and examples. It describes the current
**Mozia Core 1.7.1** release (tag `v1.7.1`); **1.7.0** is the prior release.

<!-- The "Current ecosystem" section below is generated from the canonical release manifest
     (docs/.vitepress/release-manifest.json) by mozia-ops/scripts/sync-ecosystem.mjs. Edit the
     manifest, not the generated lines between the mozia:managed markers. -->

## Current ecosystem

<!-- mozia:managed:core-version -->
**Mozia Core 1.7.1** (tag `v1.7.1`)
<!-- mozia:managed:end -->

SDKs and CLI (published):

<!-- mozia:managed:sdk-table -->
| Package | Version | Registry |
| --- | --- | --- |
| @mozia/js | 0.9.0 | npm |
| @mozia/react-native | 0.4.0 | npm |
| mozia_flutter | 1.2.1 | pub.dev |
| mozia-ios | 1.2.0 | SwiftPM |
| io.github.mozia-platform:mozia-android | 1.2.0 | Maven Central |
| mozia-cli | 0.7.0 | npm |
<!-- mozia:managed:end -->

Feature maturity (introductions are immutable history):

<!-- mozia:managed:feature-status -->
- **Realtime LiveQuery** — Beta (since 1.0.0)
- **Search** — Available (limited) (since 1.0.0)
- **Push notifications** — Beta (since 1.3.0)
- **Webhooks** — Beta (since 1.4.0)
- **Lifecycle Hooks** — Beta (since 1.5.0)
- **OSS Functions Runtime** — Beta (since 1.6.0)
- **Advanced Record Authorization** — Beta (since 1.7.0)
- **Legacy in-process Cloud Code** — Disabled
- **Mozia Cloud** — Planned
<!-- mozia:managed:end -->

Mozia Core keeps only its operator runbooks and the documentation its tests read (for example
the tested install guide, [`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md));
pages here link to them.

> **Availability.** Deployed at <https://mozia.zossia.com/docs/> via the established atomic
> InMotion mechanism (see [Deployment](#deployment)).

## Development

Requires Node.js 22.

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Checks

```bash
npm run check-claims   # fails on claims that are false for the current Core, internal codes, private paths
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
