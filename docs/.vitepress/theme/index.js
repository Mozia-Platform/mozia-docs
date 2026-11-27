import DefaultTheme from 'vitepress/theme';
import './brand.css';

// The stock theme, plus brand tokens. No component overrides: the default theme is
// already fast, accessible and keyboard-navigable, and replacing parts of it would mean
// maintaining them.
//
// The one addition: client-side page changes are reported to the shared consent and
// measurement layer (/mz/measure.js, served by the website on the same origin). It records
// the first page itself, ignores repeats, and is absent in local previews.
export default {
  extends: DefaultTheme,
  enhanceApp({ router }) {
    if (typeof window === 'undefined') return;
    router.onAfterRouteChange = () => {
      window.mzMeasure?.page();
    };
  },
};
