import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const fromRoot = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  // The website's source lives in client/ (index.html is there).
  root: fromRoot('./client'),
  plugins: [react(), tailwindcss()],
  resolve: {
    // import { ChessEngine } from '@shared'  →  shared/index.js
    alias: { '@shared': fromRoot('./shared/index.js') },
  },
  server: { port: 5173 },
  build: { outDir: fromRoot('./dist'), emptyOutDir: true },
});
