import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.VITE_BASE_PATH || './'

export default defineConfig({
  resolve: {
    alias: {
      '@codemirror/lang-html': fileURLToPath(new URL('./src/editor/htmlLanguageStub.ts', import.meta.url)),
    },
  },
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
        // Only the initial app shell is precached. Lazy chunks (highlight.js languages,
        // optional fonts, and Mermaid with its diagram chunks) are cached at runtime
        // by the 'markdan-lazy-assets' route once a document actually needs them.
        globPatterns: [
          'index.html',
          'manifest.webmanifest',
          'favicon.svg',
          'icons/*.png',
          'assets/index-*.{js,css}',
          'assets/react-*.js',
          'assets/editor-*.js',
          'assets/markup-*.js',
          'assets/rolldown-runtime-*.js',
          'assets/workbox-window*.js',
          'assets/Vazirmatn*.woff2',
        ],
        globIgnores: [
          'assets/javascript-*.js',
          'assets/typescript-*.js',
          'assets/python-*.js',
          'assets/bash-*.js',
          'assets/json-*.js',
          'assets/css-*.js',
          'assets/xml-*.js',
          'assets/markdown-*.js',
          'assets/sql-*.js',
          'assets/yaml-*.js',
          'assets/core-*.js',
          'assets/estedad-*.css',
          'assets/sahel-*.css',
          'assets/shabnam-*.css',
          'assets/samim-*.css',
          'assets/ibm-plex-*.css',
          'assets/parastoo-*.css',
          'assets/vazir-code-*.css',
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
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/assets\/.+\.(?:js|css)$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'markdan-lazy-assets',
              expiration: {
                maxEntries: 40,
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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/scheduler')) return 'react'
          if (id.includes('node_modules/@codemirror') || id.includes('node_modules/@lezer')) return 'editor'
          if (
            id.includes('node_modules/markdown-it') ||
            id.includes('node_modules/dompurify') ||
            id.includes('node_modules/linkify-it') ||
            id.includes('node_modules/mdurl') ||
            id.includes('node_modules/uc.micro') ||
            id.includes('node_modules/entities') ||
            id.includes('node_modules/punycode')
          ) return 'markup'
        },
      },
    },
  },
})
