import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [viteSingleFile()],
  server: { hmr: false, port: 3000, strictPort: true },
  build: { target: 'safari15', chunkSizeWarningLimit: 2000 },
})
