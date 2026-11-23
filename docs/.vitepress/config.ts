import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

export default withMermaid(
  defineConfig({
    title: "Mozia",
    description:
      "Open-source Firebase alternative. Self-hosted backend platform with realtime APIs, MBaaS for modern apps, and built-in developer debugging tools.",
    base: "/mozia-docs/",
    head: [
      [
        "meta",
        {
          name: "keywords",
          content:
            "open source Firebase alternative, self-hosted backend platform, realtime backend infrastructure, MBaaS, backend as a service, Parse alternative, Supabase alternative",
        },
      ],
    ],
    themeConfig: {
      editLink: {
        pattern:
          "https://github.com/Mozia-Platform/mozia-docs/edit/main/docs/:path",
        text: "Edit this page on GitHub",
      },
      logo: "/icon.png",
      nav: [
        { text: "Home", link: "/" },
        { text: "Core 1.0", link: "/core-1-0" },
        { text: "Getting Started", link: "/getting-started/quick-start" },
        { text: "SDK", link: "/sdk/javascript" },
        { text: "Examples", link: "/examples/blog" },
        { text: "Platform", link: "/platform/collections" },
        { text: "DevTools", link: "/devtools/overview" },
        { text: "CLI", link: "/cli/installation" },
        { text: "Architecture", link: "/architecture/overview" },
        { text: "API", link: "/api/authentication" },
        { text: "GitHub", link: "https://github.com/Mozia-Platform/mozia-core" },
      ],
      sidebar: [
        {
          text: "Introduction",
          items: [
            { text: "Introduction", link: "/introduction" },
            { text: "Core 1.0 at a glance", link: "/core-1-0" },
            { text: "Why Mozia", link: "/introduction/why-mozia" },
            { text: "How Mozia Works", link: "/introduction/how-mozia-works" },
          ],
        },
        {
          text: "Getting Started",
          items: [
            { text: "Quick Start", link: "/getting-started/quick-start" },
            { text: "Installation", link: "/getting-started/installation" },
            {
              text: "Create First App",
              link: "/getting-started/create-first-app",
            },
            {
              text: "Create Collection",
              link: "/getting-started/create-collection",
            },
            { text: "Create Record", link: "/getting-started/create-record" },
            {
              text: "Querying Records",
              link: "/getting-started/querying-records",
            },
          ],
        },
        {
          text: "Concepts",
          items: [
            { text: "Apps", link: "/concepts/apps" },
            { text: "Collections", link: "/concepts/collections" },
            { text: "Records", link: "/concepts/records" },
            { text: "ACL", link: "/concepts/acl" },
            { text: "Realtime", link: "/concepts/realtime" },
          ],
        },
        {
          text: "Examples",
          items: [
            { text: "Blog", link: "/examples/blog" },
            { text: "Chat App", link: "/examples/chat-app" },
            { text: "E-commerce", link: "/examples/ecommerce" },
            { text: "Social Network", link: "/examples/social-network" },
          ],
        },
        {
          text: "SDK",
          collapsed: false,
          items: [
            { text: "Installation", link: "/sdk/installation" },
            {
              text: "JavaScript",
              collapsed: true,
              items: [
                { text: "API Reference", link: "/sdk/javascript" },
                { text: "Authentication", link: "/sdk/authentication" },
                { text: "Queries", link: "/sdk/queries" },
                { text: "Realtime", link: "/sdk/realtime" },
                { text: "Files", link: "/sdk/files" },
                { text: "Push (not in Core 1.0)", link: "/sdk/push-notifications" },
                { text: "Cloud Functions (not in Core 1.0)", link: "/sdk/cloud-functions" },
              ],
            },
            {
              text: "iOS",
              collapsed: true,
              items: [
                { text: "API Reference", link: "/sdk/ios/" },
                { text: "Authentication", link: "/sdk/ios/authentication" },
                { text: "Queries", link: "/sdk/ios/queries" },
                { text: "Realtime", link: "/sdk/ios/realtime" },
                { text: "Files", link: "/sdk/ios/files" },
                {
                  text: "Push (not in Core 1.0)",
                  link: "/sdk/ios/push-notifications",
                },
                {
                  text: "Cloud Functions (not in Core 1.0)",
                  link: "/sdk/ios/cloud-functions",
                },
              ],
            },
            {
              text: "Android",
              collapsed: true,
              items: [
                { text: "API Reference", link: "/sdk/android/" },
                { text: "Authentication", link: "/sdk/android/authentication" },
                { text: "Queries", link: "/sdk/android/queries" },
                { text: "Realtime", link: "/sdk/android/realtime" },
                { text: "Files", link: "/sdk/android/files" },
                {
                  text: "Push (not in Core 1.0)",
                  link: "/sdk/android/push-notifications",
                },
                {
                  text: "Cloud Functions (not in Core 1.0)",
                  link: "/sdk/android/cloud-functions",
                },
              ],
            },
            { text: "React Native", link: "/sdk/react-native" },
            { text: "Flutter", link: "/sdk/flutter" },
          ],
        },
        {
          text: "Platform Concepts",
          items: [
            { text: "Collections", link: "/platform/collections" },
            { text: "Records", link: "/platform/records" },
            { text: "Roles & ACL", link: "/platform/roles-and-acl" },
            { text: "Realtime System (Beta)", link: "/platform/realtime-system" },
            { text: "Cloud Code (not in Core 1.0)", link: "/platform/cloud-code" },
            { text: "File Storage", link: "/platform/file-storage" },
            { text: "Push System (not in Core 1.0)", link: "/platform/push-system" },
          ],
        },
        {
          text: "DevTools (off by default)",
          items: [
            { text: "Overview", link: "/devtools/overview" },
            { text: "Query Playground", link: "/devtools/query-playground" },
            { text: "Query Analyzer", link: "/devtools/query-analyzer" },
            { text: "API Debugger", link: "/devtools/api-debugger" },
            { text: "Realtime Tester", link: "/devtools/realtime-tester" },
            { text: "Event Inspector", link: "/devtools/event-inspector" },
            { text: "Time Travel", link: "/devtools/time-travel" },
            {
              text: "Subscription Visualizer",
              link: "/devtools/subscription-visualizer",
            },
            { text: "Event Logs", link: "/devtools/event-logs" },
          ],
        },
        {
          text: "CLI",
          items: [
            { text: "Installation", link: "/cli/installation" },
            { text: "Commands", link: "/cli/commands" },
          ],
        },
        {
          text: "Deployment",
          items: [
            { text: "Self-Hosting", link: "/deployment/self-hosting" },
            {
              text: "Production Checklist",
              link: "/deployment/production-checklist",
            },
            {
              text: "Monitoring and Backups",
              link: "/deployment/monitoring-and-backups",
            },
            {
              text: "Hosted (not offered)",
              link: "/deployment/hosted-architecture",
            },
          ],
        },
        {
          text: "Architecture",
          items: [
            {
              text: "Platform Overview",
              link: "/architecture/platform-overview",
            },
            { text: "Overview", link: "/architecture/overview" },
            { text: "Event System", link: "/architecture/event-system" },
            { text: "Query Engine", link: "/architecture/query-engine" },
            {
              text: "Realtime Architecture",
              link: "/architecture/realtime-architecture",
            },
            { text: "Plugin System", link: "/architecture/plugin-system" },
          ],
        },
        {
          text: "REST API",
          items: [
            { text: "Errors", link: "/api/errors" },
            { text: "Authentication", link: "/api/authentication" },
            { text: "Collections", link: "/api/collections" },
            { text: "Records", link: "/api/records" },
            { text: "Files", link: "/api/files" },
            { text: "Push (not in Core 1.0)", link: "/api/push" },
            { text: "Functions (not in Core 1.0)", link: "/api/functions" },
            { text: "Plugins", link: "/api/plugins" },
          ],
        },
      ],
      socialLinks: [
        { icon: "github", link: "https://github.com/Mozia-Platform/mozia-core" },
      ],
      search: {
        provider: "local",
      },
      footer: {
        message: "Your Backend. Your Database. Your Hosting.",
        copyright:
          "Copyright © 2026 Mokhlas Hussein. Released under the Apache License, Version 2.0.",
      },
    },
  }),
);
