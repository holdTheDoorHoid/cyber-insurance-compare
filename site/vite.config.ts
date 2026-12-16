import { defineConfig, type Plugin } from 'vite'
import { resolve } from 'node:path'

// The Answer-once page never talks to a server (D-3, D-8). In the built site its HTML carries a
// Content-Security-Policy that forbids network requests from scripts (connect-src 'none') and
// form submissions, so the browser itself enforces it. Dev mode is left alone because Vite's
// hot reload needs a websocket.
export const APPLY_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-src 'none'",
  "worker-src 'none'",
].join('; ')

function applyCsp(): Plugin {
  return {
    name: 'apply-csp',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      if (!ctx.filename.endsWith('apply.html')) return html
      return html.replace('<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${APPLY_CSP}" />`)
    },
  }
}

// Served from https://holdthedoorhoid.github.io/cyber-insurance-compare/
export default defineConfig({
  base: './',
  plugins: [applyCsp()],
  build: {
    // The preload polyfill fetch()es module URLs; every browser we target supports modulepreload.
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        compare: resolve(__dirname, 'compare.html'),
        apply: resolve(__dirname, 'apply.html'),
        about: resolve(__dirname, 'about.html'),
      },
    },
  },
})
