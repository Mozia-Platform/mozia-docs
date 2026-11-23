<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mozia-wordmark-panel.png">
    <img src=".github/assets/mozia-wordmark.png" alt="Mozia" width="320">
  </picture>
</p>

<p align="center">
  <strong>Your Backend. Your Database. Your Hosting.</strong>
</p>

<p align="center">Documentation site for the Mozia platform.</p>

---

> **Availability.** Not deployed. GitHub Pages is disabled for this repository.

> **Core docs are canonical.** Mozia Core ships its own documentation
> ([`docs-site/`](https://github.com/Mozia-Platform/mozia-core/tree/main/docs-site) and
> [`docs/`](https://github.com/Mozia-Platform/mozia-core/tree/main/docs)). This site is
> reconciled against Core 1.0.0; where the two differ, Core's documentation wins. Every
> page carries that notice, and `npm run check-claims` fails on statements already proven
> false against Core 1.0.0.

Documentation website for [Mozia](https://github.com/Mozia-Platform/mozia-core), built with [VitePress](https://vitepress.dev).

## Development

```bash
npm install
npm run dev
```

Visit http://localhost:5173

## Build

```bash
npm run build
```

Output in `docs/.vitepress/dist`

## Preview

```bash
npm run preview
```

## Checks

```bash
npm run check-claims   # known false claims about Core 1.0.0
npm run build          # VitePress fails on dead internal links
```

## Licence

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). Copyright © 2026 Mokhlas Hussein.
