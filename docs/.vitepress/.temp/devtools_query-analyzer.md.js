import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Query Analyzer","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/query-analyzer.md","filePath":"devtools/query-analyzer.md"}');
const _sfc_main = { name: "devtools/query-analyzer.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="query-analyzer" tabindex="-1">Query Analyzer <a class="header-anchor" href="#query-analyzer" aria-label="Permalink to &quot;Query Analyzer&quot;">​</a></h1><p>View SQL execution plans for your queries.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Run a query</li><li>See the generated SQL</li><li>View EXPLAIN output (index usage, scan type)</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Optimize slow queries</li><li>Verify indexes are used</li><li>Understand query performance</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Query Analyzer</li><li>Enter or build a query</li><li>Run EXPLAIN</li><li>Review plan (Seq Scan vs Index Scan, etc.)</li><li>Add indexes if needed (via migrations)</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/query-analyzer.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const queryAnalyzer = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  queryAnalyzer as default
};
