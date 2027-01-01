import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pages = ['index', 'ai', 'space', 'quantum', 'about', 'contact', '404'];

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: Object.fromEntries(pages.map(p => [p, `${p}.html`])) }, chunkSizeWarningLimit: 800 },
});
