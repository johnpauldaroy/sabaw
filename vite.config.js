import { defineConfig } from 'vite';

// Facebook and Messenger need a full address for the share picture. Vercel gives us the site's own domain at build time.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export default defineConfig({
  base: './',
  plugins: [{ name: 'site-address', transformIndexHtml: html => html.replaceAll('%SITE%', host ? 'https://' + host : '.') }],
  build: { target: 'esnext', chunkSizeWarningLimit: 900 }, // the game uses top-level await
});
