import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"","description":"","frontmatter":{"layout":"home","hero":{"name":"Mozia","text":"Open-source backend platform","tagline":"Open source Firebase alternative. Self-hosted backend platform with realtime APIs and powerful developer debugging tools built in.","image":{"src":"/icon.png","alt":"Mozia"},"actions":[{"theme":"brand","text":"Get Started","link":"/getting-started/quick-start"},{"theme":"alt","text":"GitHub Repository","link":"https://github.com/Mozia-Platform/mozia"},{"theme":"alt","text":"JavaScript SDK","link":"/sdk/javascript"},{"theme":"alt","text":"iOS / Android","link":"/sdk/installation"}]},"features":[{"icon":"🗄️","title":"Dynamic Collections & Records","details":"Schema-flexible collections with JSONB storage. Create, query, and update records with Parse-style operators."},{"icon":"⚡","title":"Parse-style Query Engine","details":"Rich query operators ($gt, $in, $regex), cursor pagination, and JSONB indexing for fast queries."},{"icon":"📡","title":"Realtime Subscriptions","details":"LiveQuery subscriptions over WebSockets. Get notified when records match your query."},{"icon":"☁️","title":"Cloud Functions & Hooks","details":"beforeSave, afterSave, beforeDelete, afterDelete. Run custom logic on the server."},{"icon":"🔔","title":"Push Notifications","details":"FCM and APNS support. Send to users, channels, or broadcast."},{"icon":"📁","title":"File Storage","details":"Upload, list, and serve files. Integrates with your storage backend."},{"icon":"🔌","title":"Plugin Marketplace","details":"Search, rate limit, analytics, payments plugins. Enable and configure per app."},{"icon":"🛠️","title":"Developer DevTools","details":"Query Playground, API Debugger, Realtime Tester, Event Inspector, Time Travel, and more."}]},"headers":[],"relativePath":"index.md","filePath":"index.md"}');
const _sfc_main = { name: "index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
