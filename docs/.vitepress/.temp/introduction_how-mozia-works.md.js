import { resolveComponent, useSSRContext } from "vue";
import { ssrRenderAttrs, ssrRenderSuspense, ssrRenderComponent } from "vue/server-renderer";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"How Mozia Works","description":"","frontmatter":{},"headers":[],"relativePath":"introduction/how-mozia-works.md","filePath":"introduction/how-mozia-works.md"}');
const _sfc_main = { name: "introduction/how-mozia-works.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  const _component_Mermaid = resolveComponent("Mermaid");
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="how-mozia-works" tabindex="-1">How Mozia Works <a class="header-anchor" href="#how-mozia-works" aria-label="Permalink to &quot;How Mozia Works&quot;">​</a></h1><p>The lifecycle of a request from client to response.</p><h2 id="request-flow" tabindex="-1">Request flow <a class="header-anchor" href="#request-flow" aria-label="Permalink to &quot;Request flow&quot;">​</a></h2>`);
  ssrRenderSuspense(_push, {
    default: () => {
      _push(ssrRenderComponent(_component_Mermaid, {
        id: "mermaid-9",
        class: "mermaid",
        graph: "graph%20TD%0A%20%20%20%20Client%5BClient%20Request%5D%0A%20%20%20%20API%5BMozia%20API%5D%0A%20%20%20%20Auth%5BAuth%20Validation%5D%0A%20%20%20%20QueryEngine%5BQuery%20Engine%5D%0A%20%20%20%20Database%5B(PostgreSQL)%5D%0A%20%20%20%20ACL%5BACL%20Check%5D%0A%20%20%20%20EventBus%5BEvent%20Bus%5D%0A%20%20%20%20Realtime%5BRealtime%5D%0A%20%20%20%20Response%5BResponse%5D%0A%0A%20%20%20%20Client%20--%3E%20API%0A%20%20%20%20API%20--%3E%20Auth%0A%20%20%20%20Auth%20--%3E%20QueryEngine%0A%20%20%20%20QueryEngine%20--%3E%20Database%0A%20%20%20%20API%20--%3E%20ACL%0A%20%20%20%20ACL%20--%3E%20EventBus%0A%20%20%20%20EventBus%20--%3E%20Realtime%0A%20%20%20%20Realtime%20--%3E%20Clients%5BWebSocket%20Clients%5D%0A%20%20%20%20API%20--%3E%20Response%0A"
      }, null, _parent));
    },
    fallback: () => {
      _push(` Loading... `);
    },
    _: 1
  });
  _push(`<h2 id="step-by-step" tabindex="-1">Step by step <a class="header-anchor" href="#step-by-step" aria-label="Permalink to &quot;Step by step&quot;">​</a></h2><h3 id="_1-client-request" tabindex="-1">1. Client request <a class="header-anchor" href="#_1-client-request" aria-label="Permalink to &quot;1. Client request&quot;">​</a></h3><p>SDK or REST sends a request with <code>X-Mozia-App-Key</code> (and optionally <code>X-Mozia-Session-Token</code>).</p><h3 id="_2-auth-validation" tabindex="-1">2. Auth validation <a class="header-anchor" href="#_2-auth-validation" aria-label="Permalink to &quot;2. Auth validation&quot;">​</a></h3><ul><li>App key is validated</li><li>Session token (if present) identifies the app user</li><li>Request is scoped to the app</li></ul><h3 id="_3-collection-access" tabindex="-1">3. Collection access <a class="header-anchor" href="#_3-collection-access" aria-label="Permalink to &quot;3. Collection access&quot;">​</a></h3><ul><li>Route resolves app and collection</li><li>Permissions are checked (e.g. <code>records.read</code>, <code>records.create</code>)</li></ul><h3 id="_4-query-engine" tabindex="-1">4. Query engine <a class="header-anchor" href="#_4-query-engine" aria-label="Permalink to &quot;4. Query engine&quot;">​</a></h3><p>For read operations:</p><ul><li><code>where</code> is parsed into conditions</li><li>Query builder applies filters, order, limit</li><li>Cursor pagination if requested</li></ul><h3 id="_5-acl-check" tabindex="-1">5. ACL check <a class="header-anchor" href="#_5-acl-check" aria-label="Permalink to &quot;5. ACL check&quot;">​</a></h3><ul><li>Per-record ACL is evaluated</li><li>User must have read access to see the record</li><li>Master key bypasses ACL</li></ul><h3 id="_6-event-emitted" tabindex="-1">6. Event emitted <a class="header-anchor" href="#_6-event-emitted" aria-label="Permalink to &quot;6. Event emitted&quot;">​</a></h3><p>On create/update/delete:</p><ul><li><code>RecordCreated</code>, <code>RecordUpdated</code>, or <code>RecordDeleted</code> is dispatched</li><li>Listeners run (version history, cache invalidation, hooks)</li></ul><h3 id="_7-realtime-broadcast" tabindex="-1">7. Realtime broadcast <a class="header-anchor" href="#_7-realtime-broadcast" aria-label="Permalink to &quot;7. Realtime broadcast&quot;">​</a></h3><ul><li>RealtimeEventBroadcaster receives the event</li><li>Finds subscriptions for the collection</li><li>QueryMatcher filters: only matching records</li><li>ACL check: only records the subscriber can read</li><li>Broadcasts through the configured broadcaster → subscribed clients</li></ul><h3 id="_8-response" tabindex="-1">8. Response <a class="header-anchor" href="#_8-response" aria-label="Permalink to &quot;8. Response&quot;">​</a></h3><ul><li>JSON response returned to client</li><li>Pagination metadata (cursor, total) if applicable</li></ul><h2 id="summary" tabindex="-1">Summary <a class="header-anchor" href="#summary" aria-label="Permalink to &quot;Summary&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Step</th><th>What happens</th></tr></thead><tbody><tr><td>1</td><td>Client sends request</td></tr><tr><td>2</td><td>Auth validates key/session</td></tr><tr><td>3</td><td>Collection + permissions checked</td></tr><tr><td>4</td><td>Query engine runs (for reads)</td></tr><tr><td>5</td><td>ACL filters records</td></tr><tr><td>6</td><td>Events emitted (for writes)</td></tr><tr><td>7</td><td>Realtime broadcasts to subscribers</td></tr><tr><td>8</td><td>Response returned</td></tr></tbody></table><h2 id="next" tabindex="-1">Next <a class="header-anchor" href="#next" aria-label="Permalink to &quot;Next&quot;">​</a></h2><ul><li><a href="/mozia-docs/architecture/platform-overview.html">Platform Overview</a></li><li><a href="/mozia-docs/architecture/realtime-architecture.html">Realtime Architecture</a></li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("introduction/how-mozia-works.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const howMoziaWorks = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  howMoziaWorks as default
};
