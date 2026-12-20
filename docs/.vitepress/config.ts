import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type HeadConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';

// Production: the docs are served at https://mozia.zossia.com/docs/, on the same origin as
// the website (Mozia-Platform/mozia-website), so build them with DOCS_BASE=/docs/. The
// default "/" is for local previews. Canonical URLs, Open Graph URLs and the sitemap always
// point at production. Nothing here deploys; see the website repository's deploy/ folder.
const base = process.env.DOCS_BASE ?? '/';
const siteUrl = 'https://mozia.zossia.com';
const docsUrl = `${siteUrl}/docs/`;
// Served by the website at the site root; loaded only when the docs share its origin.
const sameOriginAsWebsite = base === '/docs/';

// Launch switch, like the website's siteConfig.launch.sourcePublic: while the repositories
// are private, pages carry no "Edit this page on GitHub" link. Flip it at public launch.
const sourcePublic = true;

const socialImage = `${docsUrl}brand/mozia-social.png`;

/** The production URL of a page: guide/quick-start.md -> https://mozia.zossia.com/docs/guide/quick-start */
function pageUrl(relativePath: string): string {
  return docsUrl + relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
}

/** The first paragraph of a page's Markdown, as a meta description (155 characters at most). */
function firstParagraph(srcDir: string, relativePath: string): string | undefined {
  let text: string;
  try {
    text = readFileSync(join(srcDir, relativePath), 'utf8');
  } catch {
    return undefined;
  }
  const body = text.replace(/^---[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '');
  for (const block of body.split(/\n\s*\n/)) {
    const line = block.trim();
    if (!line || /^(#|<|\||:::|!\[|- |\* |\d+\. |>)/.test(line)) continue;
    const plain = line
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[`*_]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (plain.length < 40) continue;
    if (plain.length <= 155) return plain;
    return plain.slice(0, 154).replace(/\s+\S*$/, '') + '…';
  }
  return undefined;
}

// Breadcrumb section names, for sections that have an index page.
const sections: Record<string, string> = {
  api: 'API reference',
  sdks: 'SDKs',
  frameworks: 'Frameworks',
};

export default withMermaid(defineConfig({
  base,
  lang: 'en-GB',
  title: 'Mozia',
  // The official tagline, used verbatim as the site's title suffix and description.
  titleTemplate: ':title — Mozia',
  description: 'Your Backend. Your Database. Your Hosting. Mozia is an open-source, self-hosted Backend-as-a-Service.',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: docsUrl },
  // A broken internal link fails the build instead of shipping a dead page.
  ignoreDeadLinks: false,

  head: [
    ['meta', { name: 'theme-color', content: '#0157FB' }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }],

    // Brand typefaces (Manrope for UI and prose, JetBrains Mono for code), both
    // SIL OFL, from Bunny Fonts: no npm dependency and no Google request. The
    // theme's system stacks take over if this never loads (see theme/brand.css).
    ['link', { rel: 'preconnect', href: 'https://fonts.bunny.net', crossorigin: '' }],
    ['link', {
      rel: 'stylesheet',
      href: 'https://fonts.bunny.net/css?family=manrope:400,500,600,700,800|jetbrains-mono:400,500&display=swap',
    }],

    // The approved brand assets, from the owner's Design folder. `base` is prepended
    // by hand: these are raw strings, not asset references, so VitePress does not
    // rewrite them for a project-path build.
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}brand/mozia-icon.svg` }],
    ['link', { rel: 'icon', type: 'image/x-icon', href: `${base}favicon.ico` }],
    ['link', { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }],

    // Social preview: the approved wordmark on its own light surface, with the
    // official tagline. Built from Design/LogoWithTextTransparent.png unmodified. Titles,
    // descriptions and URLs are per page (transformHead below).
    ['meta', { property: 'og:type', content: 'article' }],
    ['meta', { property: 'og:image', content: socialImage }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Mozia — Your Backend. Your Database. Your Hosting.' }],
    ['meta', { property: 'og:site_name', content: 'Mozia' }],
    ['meta', { property: 'og:locale', content: 'en_GB' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: socialImage }],

    // The consent and measurement layer shared with the website (one choice covers both).
    // It loads nothing from a third party until a measurement ID is configured and the
    // visitor allows it.
    ...(sameOriginAsWebsite ? [['script', { src: '/mz/measure.js', defer: '' }] as HeadConfig] : []),
  ],

  // A description for every page: its frontmatter `description`, otherwise its first paragraph.
  transformPageData(pageData, { siteConfig }) {
    if (!pageData.frontmatter.description && !pageData.isNotFound) {
      const derived = firstParagraph(siteConfig.srcDir, pageData.relativePath);
      if (derived) pageData.description = derived;
    }
  },

  // Per-page canonical URL, social cards and structured data (TechArticle + BreadcrumbList).
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return [['meta', { name: 'robots', content: 'noindex' }]];
    const url = pageUrl(pageData.relativePath);
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    ];
    if (pageData.relativePath === 'index.md') return head;

    const crumbs = [
      { name: 'Mozia', item: `${siteUrl}/` },
      { name: 'Documentation', item: docsUrl },
    ];
    const section = pageData.relativePath.split('/')[0];
    if (sections[section] && pageData.relativePath !== `${section}/index.md`) {
      crumbs.push({ name: sections[section], item: `${docsUrl}${section}/` });
    }
    crumbs.push({ name: pageData.title, item: url });

    const article = {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: pageData.title,
      description,
      url,
      inLanguage: 'en-GB',
      image: socialImage,
      ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
      author: { '@type': 'Person', name: 'Mokhlas Hussein' },
      publisher: { '@id': `${siteUrl}/#organization` },
      isPartOf: { '@id': `${siteUrl}/#website` },
    };
    const breadcrumbs = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
    };
    const json = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
    head.push(['script', { type: 'application/ld+json' }, json(article)]);
    head.push(['script', { type: 'application/ld+json' }, json(breadcrumbs)]);
    return head;
  },

  themeConfig: {
    // Local index: no hosted search service, no external request, works offline.
    search: { provider: 'local' },

    siteTitle: 'Mozia',
    // The navigation mark is the approved background variant: at 24px the transparent icon's
    // off-white half disappears into a light navigation bar.
    logo: { src: '/brand/mozia-icon-bg.png', alt: '' },

    ...(sourcePublic
      ? {
          editLink: {
            pattern: 'https://github.com/Mozia-Platform/mozia-docs/edit/main/docs/:path',
            text: 'Edit this page on GitHub',
          },
        }
      : {}),

    nav: [
      { text: 'Get Started', link: '/guide/quick-start' },
      { text: 'Documentation', link: '/guide/concepts' },
      { text: 'Frameworks', link: '/frameworks/' },
      { text: 'API', link: '/api/' },
      { text: 'SDKs', link: '/sdks/' },
      {
        text: 'More',
        items: [
          { text: 'Push notifications (BETA)', link: '/push/' },
          { text: 'Webhooks (BETA)', link: '/webhooks/' },
          { text: 'Lifecycle Hooks (BETA)', link: '/lifecycle-hooks/' },
          { text: 'Functions Runtime (BETA)', link: '/functions/' },
          { text: 'Architecture', link: '/architecture/how-mozia-works' },
          { text: 'DevTools', link: '/devtools/overview' },
          { text: 'Examples', link: '/examples/blog' },
          { text: 'CLI command reference', link: '/sdks/cli-reference' },
          { text: 'Core 1.0 (historical)', link: '/history/core-1-0' },
        ],
      },
      { text: 'Website', link: `${siteUrl}/`, target: '_self', rel: '' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Getting started',
          items: [
            { text: 'Quick Start', link: '/guide/quick-start' },
            { text: 'Quick Start with the CLI', link: '/guide/quick-start-cli' },
            { text: 'Core concepts', link: '/guide/concepts' },
            { text: 'Example: Notes app', link: '/guide/example-app' },
          ],
        },
        {
          text: 'Using the API',
          items: [
            { text: 'Authentication', link: '/guide/authentication' },
            { text: 'Data', link: '/guide/data' },
            { text: 'Files', link: '/guide/files' },
            { text: 'Realtime', link: '/guide/realtime' },
            { text: 'Access Policy (BETA)', link: '/guide/access-policy' },
          ],
        },
        {
          text: 'Running Mozia',
          items: [
            { text: 'Deployment', link: '/guide/deployment' },
            { text: 'Running on several machines', link: '/guide/scaling' },
            { text: 'Operations', link: '/guide/operations' },
            { text: 'Backup and restore', link: '/guide/backup-restore' },
            { text: 'Security', link: '/guide/security' },
            { text: 'Compatibility', link: '/guide/compatibility' },
            { text: 'Troubleshooting', link: '/guide/troubleshooting' },
          ],
        },
        {
          text: 'Scope',
          items: [
            { text: 'Supported features', link: '/guide/features' },
            { text: 'Not included', link: '/guide/not-included' },
            { text: 'Known limitations', link: '/guide/limitations' },
          ],
        },
      ],
      '/frameworks/': [
        {
          text: 'Frameworks',
          items: [
            { text: 'Overview', link: '/frameworks/' },
            { text: 'JavaScript and Node', link: '/frameworks/javascript' },
            { text: 'React', link: '/frameworks/react' },
            { text: 'Next.js', link: '/frameworks/nextjs' },
            { text: 'Vue', link: '/frameworks/vue' },
          ],
        },
        {
          text: 'Native SDKs',
          items: [
            { text: 'React Native', link: '/sdks/react-native' },
            { text: 'Flutter', link: '/sdks/flutter' },
            { text: 'iOS', link: '/sdks/ios' },
            { text: 'Android', link: '/sdks/android' },
          ],
        },
      ],
      '/api/': [
        {
          text: 'API reference',
          items: [
            { text: 'Overview', link: '/api/' },
            { text: 'Authentication', link: '/api/authentication' },
            { text: 'Apps', link: '/api/apps' },
            { text: 'Collections', link: '/api/collections' },
            { text: 'Records', link: '/api/records' },
            { text: 'Files', link: '/api/files' },
            { text: 'Keys', link: '/api/keys' },
            { text: 'Plugins', link: '/api/plugins' },
            { text: 'Push notifications (BETA)', link: '/api/push' },
            { text: 'Webhooks (BETA)', link: '/api/webhooks' },
            { text: 'Lifecycle Hooks (BETA)', link: '/api/lifecycle-hooks' },
            { text: 'Functions (BETA)', link: '/api/functions' },
            { text: 'Errors', link: '/api/errors' },
          ],
        },
      ],
      '/sdks/': [
        {
          text: 'SDKs',
          items: [
            { text: 'Status', link: '/sdks/' },
            { text: 'JavaScript', link: '/sdks/javascript' },
            { text: 'React Native', link: '/sdks/react-native' },
            { text: 'Flutter', link: '/sdks/flutter' },
          ],
        },
        {
          text: 'iOS',
          collapsed: true,
          items: [
            { text: 'Overview', link: '/sdks/ios' },
            { text: 'Authentication', link: '/sdks/ios/authentication' },
            { text: 'Queries', link: '/sdks/ios/queries' },
            { text: 'Files', link: '/sdks/ios/files' },
          ],
        },
        {
          text: 'Android',
          collapsed: true,
          items: [
            { text: 'Overview', link: '/sdks/android' },
            { text: 'Authentication', link: '/sdks/android/authentication' },
            { text: 'Queries', link: '/sdks/android/queries' },
            { text: 'Files', link: '/sdks/android/files' },
          ],
        },
        {
          text: 'CLI',
          items: [
            { text: 'CLI', link: '/sdks/cli' },
            { text: 'Command reference', link: '/sdks/cli-reference' },
          ],
        },
        {
          text: 'Web frameworks',
          items: [
            { text: 'Overview', link: '/frameworks/' },
            { text: 'React', link: '/frameworks/react' },
            { text: 'Next.js', link: '/frameworks/nextjs' },
            { text: 'Vue', link: '/frameworks/vue' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: 'Architecture',
          items: [
            { text: 'How Mozia works', link: '/architecture/how-mozia-works' },
            { text: 'Overview', link: '/architecture/overview' },
            { text: 'Platform components', link: '/architecture/platform-overview' },
            { text: 'Event system', link: '/architecture/event-system' },
            { text: 'Plugin system', link: '/architecture/plugin-system' },
          ],
        },
      ],
      '/devtools/': [
        {
          text: 'DevTools',
          items: [
            { text: 'Overview', link: '/devtools/overview' },
            { text: 'Query Playground', link: '/devtools/query-playground' },
            { text: 'Query Analyzer', link: '/devtools/query-analyzer' },
            { text: 'API Debugger', link: '/devtools/api-debugger' },
            { text: 'Realtime Tester', link: '/devtools/realtime-tester' },
            { text: 'Subscription Visualizer', link: '/devtools/subscription-visualizer' },
            { text: 'Event Inspector', link: '/devtools/event-inspector' },
            { text: 'Event Logs', link: '/devtools/event-logs' },
            { text: 'Time Travel', link: '/devtools/time-travel' },
          ],
        },
      ],
      '/examples/': [
        {
          text: 'Examples',
          items: [
            { text: 'Blog', link: '/examples/blog' },
            { text: 'Chat app', link: '/examples/chat-app' },
            { text: 'E-commerce', link: '/examples/ecommerce' },
            { text: 'Social network', link: '/examples/social-network' },
          ],
        },
      ],
      '/push/': [
        {
          text: 'Push notifications (BETA)',
          items: [
            { text: 'Overview', link: '/push/' },
            { text: 'Provider setup', link: '/push/providers' },
            { text: 'Device lifecycle', link: '/push/lifecycle' },
            { text: 'REST API reference', link: '/api/push' },
            { text: 'Dashboard', link: '/push/dashboard' },
            { text: 'Operations', link: '/push/operations' },
            { text: 'Security', link: '/push/security' },
          ],
        },
        {
          text: 'SDK guides',
          items: [
            { text: 'JavaScript', link: '/push/sdk-javascript' },
            { text: 'React Native', link: '/push/sdk-react-native' },
            { text: 'Flutter', link: '/push/sdk-flutter' },
            { text: 'iOS', link: '/push/sdk-ios' },
            { text: 'Android', link: '/push/sdk-android' },
            { text: 'CLI', link: '/push/cli' },
          ],
        },
      ],
      '/webhooks/': [
        {
          text: 'Webhooks (BETA)',
          items: [
            { text: 'Overview', link: '/webhooks/' },
            { text: 'Getting started', link: '/webhooks/getting-started' },
            { text: 'Subscriptions', link: '/webhooks/subscriptions' },
            { text: 'Events and the envelope', link: '/webhooks/events' },
            { text: 'REST API reference', link: '/api/webhooks' },
            { text: 'Signatures and rotation', link: '/webhooks/signatures' },
            { text: 'Delivery and retries', link: '/webhooks/delivery' },
            { text: 'Security and privacy', link: '/webhooks/security' },
            { text: 'Operations', link: '/webhooks/operations' },
            { text: 'Troubleshooting', link: '/webhooks/troubleshooting' },
          ],
        },
        {
          text: 'SDK and tooling',
          items: [
            { text: 'JavaScript server SDK', link: '/webhooks/sdk-javascript' },
            { text: 'CLI', link: '/webhooks/cli' },
            { text: 'Dashboard', link: '/webhooks/dashboard' },
          ],
        },
      ],
      '/lifecycle-hooks/': [
        {
          text: 'Lifecycle Hooks (BETA)',
          items: [
            { text: 'Overview', link: '/lifecycle-hooks/' },
            { text: 'Getting started', link: '/lifecycle-hooks/getting-started' },
            { text: 'Managing hooks', link: '/lifecycle-hooks/hooks' },
            { text: 'Events and ordering', link: '/lifecycle-hooks/events' },
            { text: 'Before vs after semantics', link: '/lifecycle-hooks/semantics' },
            { text: 'The hook contract', link: '/lifecycle-hooks/contract' },
            { text: 'REST API reference', link: '/api/lifecycle-hooks' },
            { text: 'Security and privacy', link: '/lifecycle-hooks/security' },
            { text: 'Operations', link: '/lifecycle-hooks/operations' },
            { text: 'Troubleshooting', link: '/lifecycle-hooks/troubleshooting' },
          ],
        },
        {
          text: 'SDK and tooling',
          items: [
            { text: 'JavaScript server SDK', link: '/lifecycle-hooks/sdk-javascript' },
            { text: 'CLI', link: '/lifecycle-hooks/cli' },
            { text: 'Dashboard', link: '/lifecycle-hooks/dashboard' },
          ],
        },
      ],
      '/functions/': [
        {
          text: 'Functions Runtime (BETA)',
          items: [
            { text: 'Overview', link: '/functions/' },
            { text: 'Getting started', link: '/functions/getting-started' },
            { text: 'Writing a function', link: '/functions/writing-functions' },
            { text: 'Managing functions', link: '/functions/managing-functions' },
            { text: 'Invocation', link: '/functions/invocation' },
            { text: 'REST API reference', link: '/api/functions' },
            { text: 'Security and isolation', link: '/functions/security' },
            { text: 'Operations', link: '/functions/operations' },
            { text: 'Troubleshooting', link: '/functions/troubleshooting' },
          ],
        },
      ],
      '/history/': [
        {
          text: 'History',
          items: [{ text: 'Core 1.0 at a glance', link: '/history/core-1-0' }],
        },
      ],
    },

    outline: { level: [2, 3], label: 'On this page' },

    footer: {
      // v-html: links back to the website's pages on the same origin. The preferences button
      // stays hidden unless /mz/measure.js has an optional tracker to offer.
      message:
        'Your Backend. Your Database. Your Hosting.<br>' +
        `<a href="${siteUrl}/">Website</a> · <a href="${siteUrl}/privacy/">Privacy</a> · ` +
        `<a href="${siteUrl}/sponsor/">Sponsor</a>` +
        '<button type="button" data-mz-consent-open hidden> · Cookie preferences</button>',
      copyright: '© 2026 Mokhlas Hussein. Mozia is licensed under the Apache License, Version 2.0.',
    },

    docFooter: { prev: 'Previous', next: 'Next' },
    darkModeSwitchLabel: 'Theme',
    returnToTopLabel: 'Back to top',
    sidebarMenuLabel: 'Menu',
  },
}));
