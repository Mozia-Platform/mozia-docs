import { resolveComponent, useSSRContext } from "vue";
import { ssrRenderAttrs, ssrRenderSuspense, ssrRenderComponent } from "vue/server-renderer";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Realtime Architecture","description":"","frontmatter":{},"headers":[],"relativePath":"architecture/realtime-architecture.md","filePath":"architecture/realtime-architecture.md"}');
const _sfc_main = { name: "architecture/realtime-architecture.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  const _component_Mermaid = resolveComponent("Mermaid");
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="realtime-architecture" tabindex="-1">Realtime Architecture <a class="header-anchor" href="#realtime-architecture" aria-label="Permalink to &quot;Realtime Architecture&quot;">​</a></h1><h2 id="flow-diagram" tabindex="-1">Flow diagram <a class="header-anchor" href="#flow-diagram" aria-label="Permalink to &quot;Flow diagram&quot;">​</a></h2>`);
  ssrRenderSuspense(_push, {
    default: () => {
      _push(ssrRenderComponent(_component_Mermaid, {
        id: "mermaid-6",
        class: "mermaid",
        graph: "graph%20TD%0A%20%20%20%20Client%5BClient%20SDK%5D%0A%20%20%20%20Subscribe%5BPOST%20%2Frealtime%2Fsubscribe%5D%0A%20%20%20%20Manager%5BRealtimeSubscriptionManager%5D%0A%20%20%20%20Transport%5BOptional%20WebSocket%20Transport%5D%0A%20%20%20%20Auth%5BPOST%20%2Fbroadcasting%2Fauth%5D%0A%20%20%20%20EventBus%5BEvent%20Bus%5D%0A%20%20%20%20Broadcaster%5BRealtimeEventBroadcaster%5D%0A%20%20%20%20Matcher%5BQueryMatcher%5D%0A%20%20%20%20ACL%5BACL%20Check%5D%0A%0A%20%20%20%20Client%20--%3E%7C1.%20subscribe%7C%20Subscribe%0A%20%20%20%20Subscribe%20--%3E%20Manager%0A%20%20%20%20Manager%20--%3E%7C2.%20channel%20%2B%20id%7C%20Client%0A%20%20%20%20Client%20--%3E%7C3.%20connect%7C%20Transport%0A%20%20%20%20Client%20--%3E%7C4.%20auth%7C%20Auth%0A%20%20%20%20Transport%20--%3E%7C5.%20private%20channel%7C%20Client%0A%0A%20%20%20%20RecordChange%5BRecord%20Created%2FUpdated%2FDeleted%5D%20--%3E%20EventBus%0A%20%20%20%20EventBus%20--%3E%20Broadcaster%0A%20%20%20%20Broadcaster%20--%3E%7C6.%20find%20subscriptions%7C%20Manager%0A%20%20%20%20Broadcaster%20--%3E%20Matcher%0A%20%20%20%20Matcher%20--%3E%20ACL%0A%20%20%20%20ACL%20--%3E%7C7.%20broadcast%7C%20Transport%0A%20%20%20%20Transport%20--%3E%7C8.%20event%7C%20Client%0A"
      }, null, _parent));
    },
    fallback: () => {
      _push(` Loading... `);
    },
    _: 1
  });
  _push(`<h2 id="components" tabindex="-1">Components <a class="header-anchor" href="#components" aria-label="Permalink to &quot;Components&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Component</th><th>Role</th></tr></thead><tbody><tr><td>RealtimeSubscriptionManager</td><td>Stores subscriptions (in-memory or Redis)</td></tr><tr><td>RealtimeQueryMatcher</td><td>Checks if record matches subscription query</td></tr><tr><td>RealtimeEventBroadcaster</td><td>Listens to RecordCreated/Updated/Deleted, broadcasts</td></tr><tr><td>Realtime transport</td><td>Optional websocket server such as Laravel Reverb</td></tr><tr><td>RealtimeRecordEvent</td><td>Laravel broadcast event</td></tr></tbody></table><h2 id="flow" tabindex="-1">Flow <a class="header-anchor" href="#flow" aria-label="Permalink to &quot;Flow&quot;">​</a></h2><ol><li>Client POSTs to <code>/realtime/subscribe</code> with collection, where, order</li><li>RealtimeController creates RealtimeSubscription, stores in manager</li><li>Returns channel name and subscription_id</li><li>Client connects to the configured realtime transport and subscribes to the private channel</li><li>Client auth: POST <code>/api/broadcasting/auth</code> with app key</li><li>When record changes: RealtimeEventBroadcaster runs</li><li>Finds subscriptions for collection</li><li>For each: QueryMatcher.matches(record, query) + ACL check</li><li>Broadcasts RealtimeRecordEvent to the configured channel transport</li><li>Client receives event</li></ol><h2 id="channel-format" tabindex="-1">Channel format <a class="header-anchor" href="#channel-format" aria-label="Permalink to &quot;Channel format&quot;">​</a></h2><p><code>private-apps.{appId}.collections.{collectionId}</code></p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("architecture/realtime-architecture.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const realtimeArchitecture = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  realtimeArchitecture as default
};
