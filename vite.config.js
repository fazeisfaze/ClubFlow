import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const proxy = { '/api': 'http://localhost:3001' };

export default defineConfig({
  plugins: [tailwindcss()],
  base: './',
  server: { proxy },
  preview: { proxy },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
