import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Don't ship source maps to production.
    sourcemap: false,
    target: 'es2020',
  },
  server: { port: 5173 },
});
