import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Mozia',
  description: 'Open-source backend platform with realtime APIs and built-in developer debugging tools.',
  base: '/mozia-docs/',
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Getting Started', link: '/getting-started/installation' },
      { text: 'SDK', link: '/sdk/javascript' },
      { text: 'Platform', link: '/platform/collections' },
      { text: 'DevTools', link: '/devtools/overview' },
      { text: 'CLI', link: '/cli/installation' },
      { text: 'Architecture', link: '/architecture/overview' },
      { text: 'API', link: '/api/authentication' },
      { text: 'GitHub', link: 'https://github.com/Mozia-Platform/mozia' },
    ],
    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Introduction', link: '/introduction' },
        ],
      },
      {
        text: 'Getting Started',
        items: [
          { text: 'Installation', link: '/getting-started/installation' },
          { text: 'Create First App', link: '/getting-started/create-first-app' },
          { text: 'Create Collection', link: '/getting-started/create-collection' },
          { text: 'Create Record', link: '/getting-started/create-record' },
          { text: 'Querying Records', link: '/getting-started/querying-records' },
        ],
      },
      {
        text: 'SDK',
        items: [
          { text: 'JavaScript SDK', link: '/sdk/javascript' },
          { text: 'Authentication', link: '/sdk/authentication' },
          { text: 'Queries', link: '/sdk/queries' },
          { text: 'Realtime', link: '/sdk/realtime' },
          { text: 'Files', link: '/sdk/files' },
          { text: 'Push Notifications', link: '/sdk/push-notifications' },
          { text: 'Cloud Functions', link: '/sdk/cloud-functions' },
        ],
      },
      {
        text: 'Platform Concepts',
        items: [
          { text: 'Collections', link: '/platform/collections' },
          { text: 'Records', link: '/platform/records' },
          { text: 'Roles & ACL', link: '/platform/roles-and-acl' },
          { text: 'Realtime System', link: '/platform/realtime-system' },
          { text: 'Cloud Code', link: '/platform/cloud-code' },
          { text: 'File Storage', link: '/platform/file-storage' },
          { text: 'Push System', link: '/platform/push-system' },
        ],
      },
      {
        text: 'DevTools',
        items: [
          { text: 'Overview', link: '/devtools/overview' },
          { text: 'Query Playground', link: '/devtools/query-playground' },
          { text: 'Query Analyzer', link: '/devtools/query-analyzer' },
          { text: 'API Debugger', link: '/devtools/api-debugger' },
          { text: 'Realtime Tester', link: '/devtools/realtime-tester' },
          { text: 'Event Inspector', link: '/devtools/event-inspector' },
          { text: 'Time Travel', link: '/devtools/time-travel' },
          { text: 'Subscription Visualizer', link: '/devtools/subscription-visualizer' },
          { text: 'Event Logs', link: '/devtools/event-logs' },
        ],
      },
      {
        text: 'CLI',
        items: [
          { text: 'Installation', link: '/cli/installation' },
          { text: 'Commands', link: '/cli/commands' },
        ],
      },
      {
        text: 'Architecture',
        items: [
          { text: 'Overview', link: '/architecture/overview' },
          { text: 'Event System', link: '/architecture/event-system' },
          { text: 'Query Engine', link: '/architecture/query-engine' },
          { text: 'Realtime Architecture', link: '/architecture/realtime-architecture' },
          { text: 'Plugin System', link: '/architecture/plugin-system' },
        ],
      },
      {
        text: 'REST API',
        items: [
          { text: 'Authentication', link: '/api/authentication' },
          { text: 'Collections', link: '/api/collections' },
          { text: 'Records', link: '/api/records' },
          { text: 'Files', link: '/api/files' },
          { text: 'Push', link: '/api/push' },
          { text: 'Functions', link: '/api/functions' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Mozia-Platform/mozia' },
    ],
    search: {
      provider: 'local',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024 Mozia Platform',
    },
  },
})
