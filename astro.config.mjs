// @ts-check
import { defineConfig } from 'astro/config';

// Static single-page marketing site.
export default defineConfig({
  // Canonical origin — used for <link rel="canonical">, og:url and the JSON-LD
  // @id. Point this at wherever the marketing site is actually served.
  site: 'https://www.gyrobosslfp.com',
  output: 'static',
});
