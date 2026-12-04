/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// `base` é '/' por padrão (Netlify, local). Para o GitHub Pages de um
// repositório (servido em usuario.github.io/<repo>/), o workflow define
// VITE_BASE como '/<repo>/' durante o build.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: 'src/test/setup.ts',
  },
});
