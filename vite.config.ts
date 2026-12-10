import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Iqra Harf',
        short_name: 'Iqra Harf',
        description:
          "Apprendre à lire le Coran avec le tajwīd, lettre par lettre. Learn to read the Qur'an with tajwīd, letter by letter.",
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#FBF8F1',
        theme_color: '#0F5E57',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'hero/*-800.webp', 'audio/manifest.json', 'data/quran/index.json'],
        globIgnores: ['**/*{cyrillic,greek,vietnamese}*'],
        navigateFallback: '/index.html',
        // Opens the app when the daily reminder notification is tapped (public/sw-reminder.js).
        importScripts: ['/sw-reminder.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/data/quran/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'quran-text', expiration: { maxEntries: 130 } },
          },
          {
            // Verse translations, one file per surah, cached as they are read (see src/content/translations.ts).
            urlPattern: ({ url }) => url.pathname.startsWith('/data/translations/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'quran-translations', expiration: { maxEntries: 240 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/audio/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'audio',
              expiration: { maxEntries: 600 },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
