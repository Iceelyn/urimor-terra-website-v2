import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 2048,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        services: resolve(import.meta.dirname, 'services.html'),
        approach: resolve(import.meta.dirname, 'approach.html'),
        landscan: resolve(import.meta.dirname, 'land-scan.html'),
        team: resolve(import.meta.dirname, 'team.html'),
        about: resolve(import.meta.dirname, 'about.html'),
        news: resolve(import.meta.dirname, 'news.html'),
        demo: resolve(import.meta.dirname, 'mine-to-value-demo.html'),
      },
    },
  },
  server: { host: true, port: 5173 },
});
