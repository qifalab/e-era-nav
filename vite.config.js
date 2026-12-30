import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { services } from './src/data/services.js'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'service-directory',
      transformIndexHtml(html) {
        if (!html.includes('<!-- service-links -->')) return html
        const items = services.map(({ name, url }, i) => ({
          '@type': 'ListItem', position: i + 1, name, url,
        }))
        const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
        const links = services.map(({ name, url }) =>
          `<li><a href="${escape(url)}">${escape(name)}</a></li>`,
        )
        return html
          .replaceAll('__SERVICE_COUNT__', String(services.length))
          .replace('__SERVICE_ITEMS__', () => JSON.stringify(items).replaceAll('<', '\\u003c'))
          .replace('<!-- service-links -->', () => links.join('\n'))
      },
    },
  ],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        main: `${rootDir}index.html`,
        oj: `${rootDir}oj/index.html`,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: true,
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
})
