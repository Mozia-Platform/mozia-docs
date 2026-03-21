import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Realtime Tester","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/realtime-tester.md","filePath":"devtools/realtime-tester.md"}');
const _sfc_main = { name: "devtools/realtime-tester.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="realtime-tester" tabindex="-1">Realtime Tester <a class="header-anchor" href="#realtime-tester" aria-label="Permalink to &quot;Realtime Tester&quot;">​</a></h1><p>Test LiveQuery subscriptions from the dashboard.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Subscribe to a collection with optional where/order</li><li>See incoming events (record.created, record.updated, record.deleted)</li><li>Unsubscribe when done</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Verify realtime is working</li><li>Debug subscription matching</li><li>Test before integrating in your app</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Realtime Tester</li><li>Select collection</li><li>Add where filter (optional)</li><li>Subscribe</li><li>Create/update/delete records in another tab</li><li>See events appear in the stream</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/realtime-tester.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const realtimeTester = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  realtimeTester as default
};
