import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"API Debugger","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/api-debugger.md","filePath":"devtools/api-debugger.md"}');
const _sfc_main = { name: "devtools/api-debugger.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="api-debugger" tabindex="-1">API Debugger <a class="header-anchor" href="#api-debugger" aria-label="Permalink to &quot;API Debugger&quot;">​</a></h1><p>View and replay API requests.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>List recent API requests (from <code>api_request_logs</code>)</li><li>Inspect request/response</li><li>Replay a request (resend with same headers/body)</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Debug 4xx/5xx errors</li><li>Inspect payloads</li><li>Reproduce issues</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open API Debugger</li><li>Filter by status, endpoint, time</li><li>Click a request → see details</li><li>Replay → resend and see new response</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/api-debugger.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const apiDebugger = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  apiDebugger as default
};
