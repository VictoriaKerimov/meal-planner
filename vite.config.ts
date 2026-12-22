import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base so the same build works on GitHub Pages (/meal-planner/) or any other host.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['yum-touch-icon-v2.png'],
      manifest: {
        name: 'Yum! - Meal Planner',
        short_name: 'Yum!',
        description: 'Track groceries, plan meals, waste less.',
        theme_color: '#FAF8FF',
        background_color: '#FAF8FF',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'yum-icon-192-v2.png', sizes: '192x192', type: 'image/png' },
          { src: 'yum-icon-512-v2.png', sizes: '512x512', type: 'image/png' },
          { src: 'yum-icon-512-maskable-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Recipe library photos are cached the first time they are seen, not up front:
        // bundled ones in /food, and the rest loaded straight from Wikimedia.
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/upload\.wikimedia\.org\//,
            handler: 'CacheFirst',
            options: { cacheName: 'wiki-photos', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 90 }, cacheableResponse: { statuses: [0, 200] } }
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/food/'),
            handler: 'CacheFirst',
            options: { cacheName: 'food-photos', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 }, cacheableResponse: { statuses: [0, 200] } }
          }
        ]
      }
    })
  ],
  test: { environment: 'node' }
});
