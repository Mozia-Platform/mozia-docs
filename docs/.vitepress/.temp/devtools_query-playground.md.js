import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Query Playground","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/query-playground.md","filePath":"devtools/query-playground.md"}');
const _sfc_main = { name: "devtools/query-playground.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="query-playground" tabindex="-1">Query Playground <a class="header-anchor" href="#query-playground" aria-label="Permalink to &quot;Query Playground&quot;">​</a></h1><p>Test queries against collections without writing code.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Select a collection</li><li>Build a query with where, order, limit</li><li>Run and see results</li><li>Copy query as REST URL or SDK snippet</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Prototype queries before integrating</li><li>Verify filter logic</li><li>Share query examples with your team</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Query Playground</li><li>Select collection (e.g. <code>posts</code>)</li><li>Add where conditions: <code>{ &quot;likes&quot;: { &quot;$gt&quot;: 10 } }</code></li><li>Set order: <code>-created_at</code></li><li>Set limit: 20</li><li>Run → see results</li><li>Copy URL or code</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/query-playground.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const queryPlayground = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  queryPlayground as default
};
