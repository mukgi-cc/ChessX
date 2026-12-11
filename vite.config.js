import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const fromRoot = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  // The website's source lives in client/ (index.html is there).
  root: fromRoot('./client'),
  // Read .env from the project root (not client/).
  envDir: fromRoot('.'),
  plugins: [react(), tailwindcss()],
  resolve: {
    // import { ChessEngine } from '@shared'  →  shared/index.js
    alias: { '@shared': fromRoot('./shared/index.js') },
  },
  // host: true → also reachable from a phone or second computer on the same Wi-Fi.
  server: { port: 5173, host: true },
  build: { outDir: fromRoot('./dist'), emptyOutDir: true },
});
