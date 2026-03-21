import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Event Inspector","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/event-inspector.md","filePath":"devtools/event-inspector.md"}');
const _sfc_main = { name: "devtools/event-inspector.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="event-inspector" tabindex="-1">Event Inspector <a class="header-anchor" href="#event-inspector" aria-label="Permalink to &quot;Event Inspector&quot;">​</a></h1><p>Monitor platform events in real time.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Stream of events (RecordCreated, RecordUpdated, etc.)</li><li>Filter by type, collection</li><li>Inspect event payloads</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Trace record lifecycle</li><li>Debug hooks and listeners</li><li>Audit changes</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Event Inspector</li><li>Connect (uses Echo/WebSocket)</li><li>Perform actions (create, update, delete)</li><li>See events flow in</li><li>Expand to inspect payload</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/event-inspector.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const eventInspector = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  eventInspector as default
};
