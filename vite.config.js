import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// IMPORTANTE para GitHub Pages:
// './' funciona em qualquer nome de repositório sem precisar alterar.
// Se preferir fixar o subpath, troque por '/git-notes/' (nome exato do seu repo).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
