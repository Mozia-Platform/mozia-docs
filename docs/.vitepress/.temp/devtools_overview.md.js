import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"DevTools Overview","description":"","frontmatter":{},"headers":[],"relativePath":"devtools/overview.md","filePath":"devtools/overview.md"}');
const _sfc_main = { name: "devtools/overview.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="devtools-overview" tabindex="-1">DevTools Overview <a class="header-anchor" href="#devtools-overview" aria-label="Permalink to &quot;DevTools Overview&quot;">​</a></h1><p>Mozia includes built-in debugging tools in the dashboard.</p><h2 id="tools" tabindex="-1">Tools <a class="header-anchor" href="#tools" aria-label="Permalink to &quot;Tools&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Tool</th><th>Purpose</th></tr></thead><tbody><tr><td><strong>Query Playground</strong></td><td>Test queries against collections</td></tr><tr><td><strong>Query Analyzer</strong></td><td>View SQL execution plans</td></tr><tr><td><strong>API Debugger</strong></td><td>View and replay API requests</td></tr><tr><td><strong>Realtime Tester</strong></td><td>Test live subscriptions</td></tr><tr><td><strong>Event Inspector</strong></td><td>Monitor platform events</td></tr><tr><td><strong>Time Travel</strong></td><td>Record version history</td></tr><tr><td><strong>Subscription Visualizer</strong></td><td>See why records match queries</td></tr><tr><td><strong>Event Logs</strong></td><td>System event logs</td></tr></tbody></table><h2 id="when-to-use" tabindex="-1">When to use <a class="header-anchor" href="#when-to-use" aria-label="Permalink to &quot;When to use&quot;">​</a></h2><ul><li><strong>Query Playground</strong> — Prototype queries before coding</li><li><strong>Query Analyzer</strong> — Optimize slow queries</li><li><strong>API Debugger</strong> — Debug failed requests, replay calls</li><li><strong>Realtime Tester</strong> — Verify LiveQuery subscriptions</li><li><strong>Event Inspector</strong> — Trace record/event flow</li><li><strong>Time Travel</strong> — Inspect and restore record versions</li><li><strong>Subscription Visualizer</strong> — Understand realtime matching</li><li><strong>Event Logs</strong> — Audit and troubleshoot</li></ul><h2 id="access" tabindex="-1">Access <a class="header-anchor" href="#access" aria-label="Permalink to &quot;Access&quot;">​</a></h2><p>Open your app in the dashboard → <strong>DevTools</strong> in the sidebar.</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("devtools/overview.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const overview = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  overview as default
};
