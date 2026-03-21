import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Realtime System","description":"","frontmatter":{},"headers":[],"relativePath":"platform/realtime-system.md","filePath":"platform/realtime-system.md"}');
const _sfc_main = { name: "platform/realtime-system.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="realtime-system" tabindex="-1">Realtime System <a class="header-anchor" href="#realtime-system" aria-label="Permalink to &quot;Realtime System&quot;">​</a></h1><p>Mozia stores query-scoped, ACL-aware subscriptions and emits broadcast events for matching record changes. WebSocket delivery is optional and requires a compatible broadcaster.</p><h2 id="flow" tabindex="-1">Flow <a class="header-anchor" href="#flow" aria-label="Permalink to &quot;Flow&quot;">​</a></h2><ol><li>Client calls <code>POST /realtime/subscribe</code> with collection, where, order</li><li>Backend registers subscription and returns channel name</li><li>Client connects to a compatible broadcaster and subscribes to the private channel</li><li>Backend broadcasts <code>record.created</code>, <code>record.updated</code>, <code>record.deleted</code> when records change</li><li>Query matcher filters events—only matching records are sent</li><li>ACL check ensures subscriber has read access</li></ol><h2 id="events" tabindex="-1">Events <a class="header-anchor" href="#events" aria-label="Permalink to &quot;Events&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Event</th><th>Payload</th></tr></thead><tbody><tr><td>record.created</td><td>Full record</td></tr><tr><td>record.updated</td><td>Full record</td></tr><tr><td>record.deleted</td><td>Record ID</td></tr></tbody></table><h2 id="channel-format" tabindex="-1">Channel format <a class="header-anchor" href="#channel-format" aria-label="Permalink to &quot;Channel format&quot;">​</a></h2><p><code>private-apps.{appId}.collections.{collectionId}</code></p><h2 id="debugging" tabindex="-1">Debugging <a class="header-anchor" href="#debugging" aria-label="Permalink to &quot;Debugging&quot;">​</a></h2><p>Use <strong>Realtime Tester</strong> and <strong>Subscription Visualizer</strong> in DevTools.</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("platform/realtime-system.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const realtimeSystem = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  realtimeSystem as default
};
