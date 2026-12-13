import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  root: 'web',
  base: '/study/',
  plugins: [vue()],
  server: {
    proxy: { '/study/api/': 'http://127.0.0.1:3100' }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: [resolve('web/index.html'), resolve('web/math/index.html')]
    }
  }
})
