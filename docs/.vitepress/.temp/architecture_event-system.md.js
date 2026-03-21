import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Event System","description":"","frontmatter":{},"headers":[],"relativePath":"architecture/event-system.md","filePath":"architecture/event-system.md"}');
const _sfc_main = { name: "architecture/event-system.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="event-system" tabindex="-1">Event System <a class="header-anchor" href="#event-system" aria-label="Permalink to &quot;Event System&quot;">​</a></h1><p>Mozia uses Laravel&#39;s event system for decoupled logic.</p><h2 id="record-events" tabindex="-1">Record events <a class="header-anchor" href="#record-events" aria-label="Permalink to &quot;Record events&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Event</th><th>When</th></tr></thead><tbody><tr><td>RecordCreated</td><td>After record insert</td></tr><tr><td>RecordUpdated</td><td>After record update</td></tr><tr><td>RecordDeleted</td><td>After record delete</td></tr></tbody></table><h2 id="listeners" tabindex="-1">Listeners <a class="header-anchor" href="#listeners" aria-label="Permalink to &quot;Listeners&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Listener</th><th>Does</th></tr></thead><tbody><tr><td>RealtimeEventBroadcaster</td><td>Broadcasts to matching subscriptions</td></tr><tr><td>InvalidateRecordCache</td><td>Clears cache</td></tr><tr><td>RecordVersionHistory</td><td>Saves version snapshot</td></tr><tr><td>CloudCodeService</td><td>Runs beforeSave/afterSave hooks</td></tr></tbody></table><h2 id="event-bus" tabindex="-1">Event bus <a class="header-anchor" href="#event-bus" aria-label="Permalink to &quot;Event bus&quot;">​</a></h2><p>Domain events (RecordCreated, etc.) are dispatched from services. Listeners run synchronously or via queue.</p><h2 id="extending" tabindex="-1">Extending <a class="header-anchor" href="#extending" aria-label="Permalink to &quot;Extending&quot;">​</a></h2><p>Register listeners in <code>AppServiceProvider</code> or use the plugin system.</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("architecture/event-system.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const eventSystem = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  eventSystem as default
};
