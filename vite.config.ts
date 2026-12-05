import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'assets/shared/auri-wordmark.svg',
        'assets/shared/auri-mark.svg',
        'assets/shared/apple-touch-icon.png',
        'assets/shared/icon-monochrome.svg',
      ],
      manifest: {
        name: 'AURI',
        short_name: 'AURI',
        description: 'Companion, everyday rituals, and quiet games in one warm world.',
        theme_color: '#F7F2E8',
        background_color: '#F7F2E8',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/assets/shared/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/assets/shared/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/assets/shared/icon-monochrome.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'monochrome',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /\/assets\/.*\.(?:avif|webp|png)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'auri-artwork-cache',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    target: 'es2022',
  },
});
