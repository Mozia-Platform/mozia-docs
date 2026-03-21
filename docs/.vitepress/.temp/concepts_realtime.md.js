import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Realtime","description":"","frontmatter":{},"headers":[],"relativePath":"concepts/realtime.md","filePath":"concepts/realtime.md"}');
const _sfc_main = { name: "concepts/realtime.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="realtime" tabindex="-1">Realtime <a class="header-anchor" href="#realtime" aria-label="Permalink to &quot;Realtime&quot;">​</a></h1><p>Subscribe to record changes with LiveQuery. The OSS core stores subscriptions and emits broadcast events; WebSocket delivery requires a separately installed compatible broadcaster.</p><h2 id="how-it-works" tabindex="-1">How it works <a class="header-anchor" href="#how-it-works" aria-label="Permalink to &quot;How it works&quot;">​</a></h2><ol><li>Client calls <strong>subscribe</strong> API with collection + query (where, order)</li><li>Backend registers subscription</li><li>Client connects to a compatible websocket transport</li><li>When records change, backend broadcasts to matching subscriptions</li><li>Client receives <code>record.created</code>, <code>record.updated</code>, <code>record.deleted</code></li></ol><h2 id="query-matching" tabindex="-1">Query matching <a class="header-anchor" href="#query-matching" aria-label="Permalink to &quot;Query matching&quot;">​</a></h2><p>Only records that <strong>match your query</strong> are sent. Server-side filtering.</p><h2 id="acl" tabindex="-1">ACL <a class="header-anchor" href="#acl" aria-label="Permalink to &quot;ACL&quot;">​</a></h2><p>Subscribers only receive events for records they have <strong>read</strong> access to.</p><h2 id="events" tabindex="-1">Events <a class="header-anchor" href="#events" aria-label="Permalink to &quot;Events&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Event</th><th>When</th></tr></thead><tbody><tr><td>record.created</td><td>New record matches query</td></tr><tr><td>record.updated</td><td>Updated record still matches</td></tr><tr><td>record.deleted</td><td>Record deleted</td></tr></tbody></table><h2 id="debugging" tabindex="-1">Debugging <a class="header-anchor" href="#debugging" aria-label="Permalink to &quot;Debugging&quot;">​</a></h2><p>Use <strong>Realtime Tester</strong> and <strong>Subscription Visualizer</strong> in DevTools.</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("concepts/realtime.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const realtime = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  realtime as default
};
