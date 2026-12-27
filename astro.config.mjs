import { defineConfig } from 'astro/config';

// Yayin adresi ortam degiskeninden gelir; alt klasorde yayinlanirsa BASE_PATH verilir.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
