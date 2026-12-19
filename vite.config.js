import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rollupOptions: { output: { manualChunks: { graph: ['cytoscape'], charts: ['d3'] } } }, chunkSizeWarningLimit: 1000 },
})
