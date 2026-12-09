import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import fs from 'node:fs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-icons-css',
      apply: 'build',
      enforce: 'post',

      closeBundle() {
        const srcPath = resolve(
          import.meta.dirname,
          'src/styles/icons.css'
        );

        const distPath = resolve(
          import.meta.dirname,
          'dist/icons.css'
        );

        fs.copyFileSync(srcPath, distPath);
      },
    },
  ],

  build: {
    outDir: 'dist',
    emptyOutDir: true,

    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'OneShotUI',
      formats: ['es'],
      fileName: () => 'index.js',
      cssFileName: 'styles',
    },

    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
      ],
    },

    sourcemap: true,
  },
});