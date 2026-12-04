import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
// Keep emitted CSS assets intact in dist/ so Vite's __vitePreload for lazy
// chunks never fails CSS MIME checks or crashes WebKit/Safari on first open.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
