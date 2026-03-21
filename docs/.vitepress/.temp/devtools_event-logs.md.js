import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Event Logs","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/event-logs.md","filePath":"devtools/event-logs.md"}');
const _sfc_main = { name: "devtools/event-logs.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="event-logs" tabindex="-1">Event Logs <a class="header-anchor" href="#event-logs" aria-label="Permalink to &quot;Event Logs&quot;">​</a></h1><p>System event logs for auditing and troubleshooting.</p><h2 id="what-it-does" tabindex="-1">What it does <a class="header-anchor" href="#what-it-does" aria-label="Permalink to &quot;What it does&quot;">​</a></h2><ul><li>Log of platform events</li><li>Filter by type, time, app</li><li>Export for analysis</li></ul><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li>Audit trail</li><li>Incident investigation</li><li>Compliance</li></ul><h2 id="workflow" tabindex="-1">Workflow <a class="header-anchor" href="#workflow" aria-label="Permalink to &quot;Workflow&quot;">​</a></h2><ol><li>Open Event Logs</li><li>Set time range and filters</li><li>Browse log entries</li><li>Export if needed</li></ol></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/event-logs.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const eventLogs = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  eventLogs as default
};
