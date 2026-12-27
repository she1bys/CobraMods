// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://cobramods.com',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !/\/(admin|share-kit)\//.test(page) })],
  build: { inlineStylesheets: 'always' },
});
