import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import './brand.css';

// The stock theme, plus brand tokens. No component overrides: the default theme is
// already fast, accessible and keyboard-navigable, and replacing parts of it would mean
// maintaining them. Two additions for the shared consent and measurement layer
// (/mz/measure.js, served by the website on the same origin; absent in local previews):
//
// - client-side page changes are reported to it. It records the first page itself and
//   ignores repeats.
// - the theme hides its footer on pages with a sidebar, so those pages get their own
//   "Cookie preferences" control below the content (a layout slot, not an override).
//   Like the footer's, it stays hidden unless the layer has an optional tracker to offer.
export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-footer-before': () =>
        h('p', { class: 'mz-doc-consent' }, [
          h('button', { type: 'button', 'data-mz-consent-open': '', hidden: '' }, 'Cookie preferences'),
        ]),
    }),
  enhanceApp({ router }) {
    if (typeof window === 'undefined') return;
    router.onAfterRouteChange = () => {
      window.mzMeasure?.page();
    };
  },
};
