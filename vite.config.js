import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cssSourcemap from 'vite-plugin-css-sourcemap'

export default defineConfig({
  plugins: [vue(), cssSourcemap()],
  css: {
    devSourcemap: true,
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['color-functions', 'global-builtin'],
      },
    },
  },
  build: {
    cssMinify: false,
    sourcemap: true,
    rollupOptions: {
      output: {
        sourcemapExcludeSources: false,
      },
    },
  },
})
