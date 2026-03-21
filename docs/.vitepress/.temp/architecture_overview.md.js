import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Architecture Overview","description":"","frontmatter":{},"headers":[],"relativePath":"architecture/overview.md","filePath":"architecture/overview.md"}');
const _sfc_main = { name: "architecture/overview.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="architecture-overview" tabindex="-1">Architecture Overview <a class="header-anchor" href="#architecture-overview" aria-label="Permalink to &quot;Architecture Overview&quot;">​</a></h1><p>Mozia is built on Laravel with PostgreSQL and Redis.</p><h2 id="core-concepts" tabindex="-1">Core concepts <a class="header-anchor" href="#core-concepts" aria-label="Permalink to &quot;Core concepts&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Concept</th><th>Description</th></tr></thead><tbody><tr><td><strong>App</strong></td><td>Top-level container. All data belongs to an app.</td></tr><tr><td><strong>Collection</strong></td><td>Schema-flexible table. Holds records.</td></tr><tr><td><strong>Record</strong></td><td>Document with <code>data</code> (JSON) and optional ACL.</td></tr><tr><td><strong>App User</strong></td><td>End user. Authenticated via signup/login.</td></tr><tr><td><strong>Session</strong></td><td>App user session. Token for API requests.</td></tr><tr><td><strong>Installation</strong></td><td>Push device registration (token, platform).</td></tr><tr><td><strong>Cloud Function</strong></td><td>Server-side logic. Invoked by name.</td></tr><tr><td><strong>Hook</strong></td><td>Lifecycle trigger (beforeSave, afterSave, etc.).</td></tr><tr><td><strong>Realtime Subscription</strong></td><td>Query-scoped LiveQuery subscription.</td></tr></tbody></table><h2 id="data-flow" tabindex="-1">Data flow <a class="header-anchor" href="#data-flow" aria-label="Permalink to &quot;Data flow&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Client (SDK/API)</span></span>
<span class="line"><span>    ↓</span></span>
<span class="line"><span>Laravel API (middleware: app key, session)</span></span>
<span class="line"><span>    ↓</span></span>
<span class="line"><span>Controllers → Services → Repositories</span></span>
<span class="line"><span>    ↓</span></span>
<span class="line"><span>PostgreSQL (partitioned by collection_id)</span></span>
<span class="line"><span>    ↓</span></span>
<span class="line"><span>Events (RecordCreated, etc.)</span></span>
<span class="line"><span>    ↓</span></span>
<span class="line"><span>Listeners (Realtime broadcast, Cache invalidation, Version history)</span></span></code></pre></div><h2 id="realtime-flow" tabindex="-1">Realtime flow <a class="header-anchor" href="#realtime-flow" aria-label="Permalink to &quot;Realtime flow&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Client subscribes (REST) → SubscriptionManager</span></span>
<span class="line"><span>Record changes → RealtimeEventBroadcaster</span></span>
<span class="line"><span>    → QueryMatcher (filter)</span></span>
<span class="line"><span>    → ACL check</span></span>
<span class="line"><span>    → Broadcast to configured transport</span></span>
<span class="line"><span>Client receives via the chosen realtime transport</span></span></code></pre></div></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("architecture/overview.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const overview = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  overview as default
};
