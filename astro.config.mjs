// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Every page is built ahead of time. The adapter is here for one route, /api/chatbot.
export default defineConfig({
  site: 'https://pawelbuilds.com',
  output: 'static',
  adapter: vercel(),
  // Keeps a space between inline elements, which the newer default would strip.
  compressHTML: true,
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/api/'),
      // The same address the page gives as its own: no slash at the end.
      serialize: (item) => ({ ...item, url: item.url.replace(/(.)\/$/, '$1') })
    })
  ],
  devToolbar: { enabled: false }
});
