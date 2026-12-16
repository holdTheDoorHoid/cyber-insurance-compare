import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// Served from https://holdthedoorhoid.github.io/cyber-insurance-compare/
export default defineConfig({
  base: './',
  build: {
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
