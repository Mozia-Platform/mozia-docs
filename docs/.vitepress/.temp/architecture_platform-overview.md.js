import { resolveComponent, useSSRContext } from "vue";
import { ssrRenderAttrs, ssrRenderSuspense, ssrRenderComponent } from "vue/server-renderer";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Platform Overview","description":"","frontmatter":{},"headers":[],"relativePath":"architecture/platform-overview.md","filePath":"architecture/platform-overview.md"}');
const _sfc_main = { name: "architecture/platform-overview.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  const _component_Mermaid = resolveComponent("Mermaid");
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="platform-overview" tabindex="-1">Platform Overview <a class="header-anchor" href="#platform-overview" aria-label="Permalink to &quot;Platform Overview&quot;">​</a></h1><p>High-level architecture of Mozia. See how components connect.</p><h2 id="architecture-diagram" tabindex="-1">Architecture diagram <a class="header-anchor" href="#architecture-diagram" aria-label="Permalink to &quot;Architecture diagram&quot;">​</a></h2>`);
  ssrRenderSuspense(_push, {
    default: () => {
      _push(ssrRenderComponent(_component_Mermaid, {
        id: "mermaid-9",
        class: "mermaid",
        graph: "graph%20TD%0A%20%20%20%20subgraph%20Client%0A%20%20%20%20%20%20%20%20ClientApp%5BClient%20App%5D%0A%20%20%20%20%20%20%20%20SDK%5BSDK%20%2F%20REST%5D%0A%20%20%20%20end%0A%0A%20%20%20%20subgraph%20Mozia%20API%0A%20%20%20%20%20%20%20%20MoziaAPI%5BMozia%20API%5D%0A%20%20%20%20%20%20%20%20Auth%5BAuth%5D%0A%20%20%20%20%20%20%20%20Collections%5BCollections%5D%0A%20%20%20%20%20%20%20%20Records%5BRecords%5D%0A%20%20%20%20%20%20%20%20Files%5BFiles%5D%0A%20%20%20%20%20%20%20%20Push%5BPush%5D%0A%20%20%20%20%20%20%20%20CloudFunctions%5BCloud%20Functions%5D%0A%20%20%20%20end%0A%0A%20%20%20%20subgraph%20Storage%0A%20%20%20%20%20%20%20%20Postgres%5B(PostgreSQL)%5D%0A%20%20%20%20%20%20%20%20Redis%5B(Redis)%5D%0A%20%20%20%20%20%20%20%20FileStorage%5BFile%20Storage%5D%0A%20%20%20%20end%0A%0A%20%20%20%20subgraph%20Realtime%0A%20%20%20%20%20%20%20%20EventBus%5BEvent%20Bus%5D%0A%20%20%20%20%20%20%20%20RealtimeSystem%5BRealtime%20System%5D%0A%20%20%20%20%20%20%20%20Transport%5BOptional%20WebSocket%20Transport%5D%0A%20%20%20%20end%0A%0A%20%20%20%20subgraph%20DevTools%0A%20%20%20%20%20%20%20%20Dashboard%5BDashboard%5D%0A%20%20%20%20%20%20%20%20QueryPlayground%5BQuery%20Playground%5D%0A%20%20%20%20%20%20%20%20APIDebugger%5BAPI%20Debugger%5D%0A%20%20%20%20end%0A%0A%20%20%20%20ClientApp%20--%3E%20SDK%0A%20%20%20%20SDK%20--%3E%20MoziaAPI%0A%0A%20%20%20%20MoziaAPI%20--%3E%20Auth%0A%20%20%20%20MoziaAPI%20--%3E%20Collections%0A%20%20%20%20MoziaAPI%20--%3E%20Records%0A%20%20%20%20MoziaAPI%20--%3E%20Files%0A%20%20%20%20MoziaAPI%20--%3E%20Push%0A%20%20%20%20MoziaAPI%20--%3E%20CloudFunctions%0A%0A%20%20%20%20Collections%20--%3E%20Postgres%0A%20%20%20%20Records%20--%3E%20Postgres%0A%20%20%20%20Auth%20--%3E%20Postgres%0A%20%20%20%20Files%20--%3E%20FileStorage%0A%0A%20%20%20%20MoziaAPI%20--%3E%20EventBus%0A%20%20%20%20EventBus%20--%3E%20RealtimeSystem%0A%20%20%20%20RealtimeSystem%20--%3E%20Transport%0A%20%20%20%20Transport%20--%3E%7Cevents%7C%20SDK%0A%0A%20%20%20%20Dashboard%20--%3E%20MoziaAPI%0A%20%20%20%20QueryPlayground%20--%3E%20Postgres%0A%20%20%20%20APIDebugger%20--%3E%20MoziaAPI%0A"
      }, null, _parent));
    },
    fallback: () => {
      _push(` Loading... `);
    },
    _: 1
  });
  _push(`<h2 id="data-flow" tabindex="-1">Data flow <a class="header-anchor" href="#data-flow" aria-label="Permalink to &quot;Data flow&quot;">​</a></h2><ol><li><strong>Client</strong> → SDK or REST → <strong>Mozia API</strong></li><li><strong>Auth</strong> validates app key / session</li><li><strong>Collections</strong> → <strong>Records</strong> → <strong>PostgreSQL</strong></li><li><strong>Files</strong> → <strong>File Storage</strong> (local, S3, etc.)</li><li><strong>Push</strong> → <strong>Redis</strong> queue → FCM/APNS</li><li><strong>Cloud Functions</strong> → PHP hooks / logic</li><li><strong>Record events</strong> → <strong>Event Bus</strong> → <strong>Realtime System</strong> → optional websocket transport → subscribed clients</li></ol><h2 id="key-components" tabindex="-1">Key components <a class="header-anchor" href="#key-components" aria-label="Permalink to &quot;Key components&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Component</th><th>Role</th></tr></thead><tbody><tr><td><strong>Mozia API</strong></td><td>Laravel REST API, app-scoped</td></tr><tr><td><strong>Auth</strong></td><td>App keys, sessions, ACL</td></tr><tr><td><strong>PostgreSQL</strong></td><td>Collections, records, users, JSONB</td></tr><tr><td><strong>Redis</strong></td><td>Cache, queue, sessions</td></tr><tr><td><strong>Event Bus</strong></td><td>RecordCreated, RecordUpdated, RecordDeleted</td></tr><tr><td><strong>Realtime</strong></td><td>Subscription manager, query matcher, ACL-aware broadcast</td></tr><tr><td><strong>Realtime transport</strong></td><td>Optional websocket server such as Laravel Reverb</td></tr><tr><td><strong>DevTools</strong></td><td>Dashboard debugging tools</td></tr></tbody></table><h2 id="next" tabindex="-1">Next <a class="header-anchor" href="#next" aria-label="Permalink to &quot;Next&quot;">​</a></h2><ul><li><a href="/mozia-docs/architecture/event-system.html">Event System</a></li><li><a href="/mozia-docs/architecture/realtime-architecture.html">Realtime Architecture</a></li><li><a href="/mozia-docs/architecture/query-engine.html">Query Engine</a></li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("architecture/platform-overview.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const platformOverview = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  platformOverview as default
};
