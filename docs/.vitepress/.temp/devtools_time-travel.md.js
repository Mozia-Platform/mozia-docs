import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Time Travel","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/time-travel.md","filePath":"devtools/time-travel.md"}');
const _sfc_main = { name: "devtools/time-travel.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="time-travel" tabindex="-1">Time Travel <a class="header-anchor" href="#time-travel" aria-label="Permalink to &quot;Time Travel&quot;">​</a></h1><p>View and restore record version history.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Select a record</li><li>See all versions (from <code>record_versions</code>)</li><li>Diff between versions</li><li>Restore a previous version</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Audit changes</li><li>Revert mistakes</li><li>Debug data issues</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Time Travel</li><li>Select collection and record</li><li>Browse version list</li><li>Compare versions (diff view)</li><li>Restore if needed</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/time-travel.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const timeTravel = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  timeTravel as default
};
