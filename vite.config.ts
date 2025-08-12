import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    vue(),
    dts({
      insertTypesEntry: true,
      include: ['src/**/*.ts', 'src/**/*.vue'],
      outDir: 'dist',
    }),
  ],
  build: {
    sourcemap: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'df-vue',
      fileName: (format) => format === 'es' ? 'df-vue.es.js' : 'df-vue.cjs',
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: ['vue', 'papaparse'],
      output: {
        globals: {
          vue: 'Vue',
          papaparse: 'Papa',
        },
      },
    },
  },
  resolve: {
    alias: {
      'df-vue': resolve(__dirname, 'src'),
    },
  },
});
