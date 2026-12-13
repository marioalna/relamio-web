import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://relamio.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Never inline scripts as data: URIs: the CSP only allows script files from this site.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: (page) => !/\/r\/?$/.test(page) })],
});
