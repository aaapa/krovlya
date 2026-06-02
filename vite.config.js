import { defineConfig } from 'vite';
import { resolve } from 'path';
import injectHTML from 'vite-plugin-html-inject';

export default defineConfig(({ command }) => ({
  base: '/krovlya/',
  plugins: [injectHTML()],
  resolve: {
    alias: [{ find: '@/', replacement: resolve('src') + '/'}],
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        entryFileNames: 'main.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'index.css')
            return 'main.css';
          return '[name].[ext]';
        },
      },
      inject: {
        target: 'body'
      }
    },
    assetsDir: '',
    outDir: 'dist',
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: (content, filePath) => {
          if (filePath.includes('scss/helpers')) return content;
          return `@use '@/scss/helpers' as *;\n${content}`;
        },
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
}));

