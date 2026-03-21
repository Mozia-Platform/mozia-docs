import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Subscription Visualizer","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/subscription-visualizer.md","filePath":"devtools/subscription-visualizer.md"}');
const _sfc_main = { name: "devtools/subscription-visualizer.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="subscription-visualizer" tabindex="-1">Subscription Visualizer <a class="header-anchor" href="#subscription-visualizer" aria-label="Permalink to &quot;Subscription Visualizer&quot;">​</a></h1><p>Understand why records match (or don&#39;t match) realtime subscriptions.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>List active subscriptions</li><li>Show query conditions per subscription</li><li>Simulate: &quot;Would record X match subscription Y?&quot;</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Debug LiveQuery not firing</li><li>Understand query matching logic</li><li>Verify ACL filtering</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Subscription Visualizer</li><li>See active subscriptions</li><li>Pick a subscription</li><li>Enter a record (or use existing)</li><li>See match result and reason</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/subscription-visualizer.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const subscriptionVisualizer = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  subscriptionVisualizer as default
};
