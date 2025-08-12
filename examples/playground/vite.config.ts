import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      'df-vue': resolve(__dirname, '../../src')
    }
  },
  optimizeDeps: {
    exclude: ['df-vue']
  },
  server: {
    port: 5173
  }
});
