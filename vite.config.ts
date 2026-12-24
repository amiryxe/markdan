import { readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.VITE_BASE_PATH || './'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifestFilename: 'manifest.webmanifest',
      manifest: {
        id: './',
        name: 'Markdan — مارکدان',
        short_name: 'Markdan',
        description: 'Offline Markdown editor for Persian, Arabic, English, and mixed bidirectional text.',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fafaf9',
        theme_color: '#fafaf9',
        categories: ['productivity', 'utilities'],
        lang: 'en',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        globPatterns: [
          'index.html',
          'manifest.webmanifest',
          'favicon.svg',
          'icons/*.png',
          'assets/*.{js,css}',
          'assets/Vazirmatn*.woff2',
        ],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\.(?:woff2?|ttf)$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'markdan-fonts',
              expiration: {
                maxEntries: 48,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
    {
      name: 'dedupe-manifest-link',
      closeBundle() {
        const file = 'dist/index.html'
        const html = readFileSync(file, 'utf8')
        let seen = false
        const next = html.replace(/<link rel="manifest"[^>]*>/g, (tag) => {
          if (seen) return ''
          seen = true
          return tag
        })
        if (next !== html) writeFileSync(file, next)
      },
    },
  ],
  base,
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
  },
})
