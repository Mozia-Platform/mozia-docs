import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Collections","description":"","frontmatter":{},"headers":[],"relativePath":"concepts/collections.md","filePath":"concepts/collections.md"}');
const _sfc_main = { name: "concepts/collections.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="collections" tabindex="-1">Collections <a class="header-anchor" href="#collections" aria-label="Permalink to &quot;Collections&quot;">​</a></h1><p>Collections are similar to database tables. Each collection contains records.</p><h2 id="what-is-a-collection" tabindex="-1">What is a collection? <a class="header-anchor" href="#what-is-a-collection" aria-label="Permalink to &quot;What is a collection?&quot;">​</a></h2><ul><li>A <strong>named container</strong> for records (e.g. <code>posts</code>, <code>users</code>, <code>comments</code>)</li><li>Schema-flexible: records are JSON documents</li><li>Each collection has a numeric <code>id</code> used in the API</li></ul><h2 id="structure" tabindex="-1">Structure <a class="header-anchor" href="#structure" aria-label="Permalink to &quot;Structure&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>App</span></span>
<span class="line"><span> └── Collection (posts)</span></span>
<span class="line"><span>       └── Record 1</span></span>
<span class="line"><span>       └── Record 2</span></span>
<span class="line"><span>       └── ...</span></span></code></pre></div><h2 id="creating-collections" tabindex="-1">Creating collections <a class="header-anchor" href="#creating-collections" aria-label="Permalink to &quot;Creating collections&quot;">​</a></h2><p>Via dashboard or API:</p><div class="language-http vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">http</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#D73A49", "--shiki-dark": "#F97583" })}">POST</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}"> /api/apps/{app}/collections</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">{</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}">&quot;name&quot;</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">: </span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}">&quot;posts&quot;</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">}</span></span></code></pre></div><h2 id="records" tabindex="-1">Records <a class="header-anchor" href="#records" aria-label="Permalink to &quot;Records&quot;">​</a></h2><p>Records in a collection have:</p><ul><li><code>id</code> — Auto-increment</li><li><code>data</code> — JSON object (title, body, likes, etc.)</li><li><code>acl</code> — Optional access control</li><li><code>created_at</code>, <code>updated_at</code></li></ul><h2 id="best-practices" tabindex="-1">Best practices <a class="header-anchor" href="#best-practices" aria-label="Permalink to &quot;Best practices&quot;">​</a></h2><ul><li>Use <strong>plural</strong> names: <code>posts</code>, <code>users</code>, <code>comments</code></li><li>One collection per <strong>entity type</strong></li><li>Keep <code>data</code> flat when possible for simpler queries</li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("concepts/collections.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const collections = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  collections as default
};
