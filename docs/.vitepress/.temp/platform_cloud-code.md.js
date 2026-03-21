import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Cloud Code","description":"","frontmatter":{},"headers":[],"relativePath":"platform/cloud-code.md","filePath":"platform/cloud-code.md"}');
const _sfc_main = { name: "platform/cloud-code.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="cloud-code" tabindex="-1">Cloud Code <a class="header-anchor" href="#cloud-code" aria-label="Permalink to &quot;Cloud Code&quot;">​</a></h1><p>Server-side logic: functions and hooks.</p><h2 id="functions" tabindex="-1">Functions <a class="header-anchor" href="#functions" aria-label="Permalink to &quot;Functions&quot;">​</a></h2><p>Named functions you invoke from the client:</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#D73A49", "--shiki-dark": "#F97583" })}">await</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}"> mozia.functions.</span><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">invoke</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">(appId, </span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}">&#39;sendEmail&#39;</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">, { email, subject });</span></span></code></pre></div><p>Define in dashboard. Stored as PHP code in the database.</p><h2 id="hooks" tabindex="-1">Hooks <a class="header-anchor" href="#hooks" aria-label="Permalink to &quot;Hooks&quot;">​</a></h2><p>Automatic triggers on record lifecycle:</p><table tabindex="0"><thead><tr><th>Hook</th><th>When</th><th>Can modify</th></tr></thead><tbody><tr><td>beforeSave</td><td>Before create/update</td><td>Yes</td></tr><tr><td>afterSave</td><td>After create/update</td><td>No</td></tr><tr><td>beforeDelete</td><td>Before delete</td><td>No</td></tr><tr><td>afterDelete</td><td>After delete</td><td>No</td></tr></tbody></table><h2 id="use-cases" tabindex="-1">Use cases <a class="header-anchor" href="#use-cases" aria-label="Permalink to &quot;Use cases&quot;">​</a></h2><ul><li>Validation (beforeSave)</li><li>Side effects (afterSave: send email, update analytics)</li><li>Enrichment (beforeSave: set timestamps)</li><li>Cleanup (afterDelete: remove related data)</li></ul><h2 id="deployment" tabindex="-1">Deployment <a class="header-anchor" href="#deployment" aria-label="Permalink to &quot;Deployment&quot;">​</a></h2><p>Currently: edit in dashboard. Future: <code>mozia functions deploy</code> from Git.</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("platform/cloud-code.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const cloudCode = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  cloudCode as default
};
