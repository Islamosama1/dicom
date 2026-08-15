import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  optimizeDeps: {
    // These codec packages are only imported from inside the dicom-image-loader
    // web worker, so Vite's dependency crawl (which starts at index.html) never
    // discovers them and skips its usual CJS-to-ESM interop. The worker then
    // tries to `import` these UMD (module.exports) files as native ESM and
    // fails with "does not provide an export named 'default'", which kills the
    // whole worker silently (decode just hangs forever, no visible error).
    // Listing them here forces Vite to pre-bundle (and interop) them too.
    include: [
      '@cornerstonejs/codec-charls/decodewasmjs',
      '@cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs',
      '@cornerstonejs/codec-openjpeg/decodewasmjs',
      '@cornerstonejs/codec-openjph/wasmjs',
    ],
  },
})
