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
reference, SDK and CLI pages, DevTools, architecture and examples. It describes **Mozia Core
1.1.0**, the upcoming release.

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

Nothing deploys on a push. `.github/workflows/deploy.yml` builds and publishes to GitHub Pages
only when run by hand, and only once Pages is enabled. Set the base path for the chosen host:

```bash
DOCS_BASE=/ npm run build            # custom domain
DOCS_BASE=/mozia-docs/ npm run build # GitHub Pages project site
```

The output is static HTML in `docs/.vitepress/dist`.

## Licence

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). Copyright © 2026 Mokhlas Hussein.
Maintained by Mokhlas Hussein ([@iMokhles](https://github.com/iMokhles)), contact@imokhles.com.
