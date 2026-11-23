import DefaultTheme from "vitepress/theme";
import { h } from "vue";
import CanonicalBanner from "./CanonicalBanner.vue";
import "./custom.css";

// Every page carries the same notice: Mozia Core's own documentation is the reference,
// and this site is reconciled against it.
export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      "doc-before": () => h(CanonicalBanner),
      "home-hero-before": () => h(CanonicalBanner),
    });
  },
};
