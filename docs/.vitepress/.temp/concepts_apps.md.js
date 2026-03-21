import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Apps","description":"","frontmatter":{},"headers":[],"relativePath":"concepts/apps.md","filePath":"concepts/apps.md"}');
const _sfc_main = { name: "concepts/apps.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="apps" tabindex="-1">Apps <a class="header-anchor" href="#apps" aria-label="Permalink to &quot;Apps&quot;">​</a></h1><p>An <strong>app</strong> is the top-level container in Mozia. Everything belongs to an app.</p><h2 id="what-is-an-app" tabindex="-1">What is an app? <a class="header-anchor" href="#what-is-an-app" aria-label="Permalink to &quot;What is an app?&quot;">​</a></h2><ul><li>One Mozia instance can host <strong>multiple apps</strong></li><li>Each app has its own: <ul><li>Collections</li><li>Records</li><li>App users</li><li>Sessions</li><li>API keys</li><li>Cloud functions</li></ul></li></ul><h2 id="use-cases" tabindex="-1">Use cases <a class="header-anchor" href="#use-cases" aria-label="Permalink to &quot;Use cases&quot;">​</a></h2><ul><li><strong>SaaS</strong>: One app per tenant</li><li><strong>Multi-product</strong>: One app per product</li><li><strong>Environments</strong>: Separate apps for staging/production</li></ul><h2 id="creating-an-app" tabindex="-1">Creating an app <a class="header-anchor" href="#creating-an-app" aria-label="Permalink to &quot;Creating an app&quot;">​</a></h2><p>Via dashboard or REST API:</p><div class="language-http vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">http</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#D73A49", "--shiki-dark": "#F97583" })}">POST</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}"> /api/apps</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">{</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}">&quot;name&quot;</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">: </span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}">&quot;My App&quot;</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">}</span></span></code></pre></div><h2 id="app-keys" tabindex="-1">App keys <a class="header-anchor" href="#app-keys" aria-label="Permalink to &quot;App keys&quot;">​</a></h2><p>Each app has API keys. Use them for:</p><ul><li>REST API: <code>X-Mozia-App-Key</code></li><li>SDK: <code>appKey</code> in config</li></ul><p>Keys can be restricted (read-only, scopes).</p></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("concepts/apps.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const apps = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  apps as default
};
