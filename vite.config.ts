import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'

const cesContent = JSON.parse(readFileSync(new URL('./src/content/ces.json', import.meta.url), 'utf8'))

function serveCesEntry(request: IncomingMessage, _response: ServerResponse, next: () => void) {
  // Match the production rewrites for the fixed QR URL, including query tags.
  if (/^\/ces\/?(?:\?|$)/.test(request.url ?? '')) {
    request.url = request.url!.replace(/^\/ces\/?(?=\?|$)/, '/ces/index.html')
  }
  next()
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), {
    name: 'ces-metadata',
    configureServer(server) { server.middlewares.use(serveCesEntry) },
    configurePreviewServer(server) { server.middlewares.use(serveCesEntry) },
    transformIndexHtml(html, context) {
      if (context.path !== '/ces/index.html') return html
      return { html, tags: [
        { tag: 'title', children: cesContent.title, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'canonical', href: cesContent.canonical }, injectTo: 'head' },
        ...[
          ['description', cesContent.description], ['robots', 'index, follow'],
          ['twitter:card', 'summary'], ['twitter:title', cesContent.title],
          ['twitter:description', cesContent.description], ['twitter:image', cesContent.image],
          ['twitter:image:alt', 'MycoDx company symbol'],
        ].map(([name, content]) => ({ tag: 'meta', attrs: { name, content } })),
        ...[
          ['og:type', 'website'], ['og:site_name', 'MycoDx'], ['og:locale', 'en_US'],
          ['og:title', cesContent.title], ['og:description', cesContent.description],
          ['og:url', cesContent.canonical], ['og:image', cesContent.image],
          ['og:image:alt', 'MycoDx company symbol'],
        ].map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
      ] }
    },
  }],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        ces: fileURLToPath(new URL('./ces/index.html', import.meta.url)),
      },
    },
  },
  server: {
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
})
