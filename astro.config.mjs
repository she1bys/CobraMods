// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import settings from './src/settings.json' with { type: 'json' };

// Pages that search engines should not list. Arabic joins them while it is a hidden preview.
const hidden = settings.arabic ? /\/(admin|share-kit)\// : /\/(admin|share-kit|ar)\//;

export default defineConfig({
  site: 'https://cobramods.com',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !hidden.test(page) })],
  build: { inlineStylesheets: 'always' },
});
