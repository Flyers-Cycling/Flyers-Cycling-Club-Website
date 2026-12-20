import process from 'node:process';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.SITE_URL || 'https://www.flyerscycling.org';
const base = process.env.BASE_PATH || '/';
const UNLISTED_PATHS = ['/xc-welcome'];

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  // Unlisted pages, shared only by link, stay out of the sitemap.
  integrations: [
    sitemap({ filter: (page) => !UNLISTED_PATHS.some((path) => page.includes(path)) }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
