import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_ENABLE_QA_FIXTURES': JSON.stringify('true'),
  },
  test: { 
    environment: 'jsdom', 
    setupFiles: ['./tests/setup.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],
    env: { VITE_ENABLE_QA_FIXTURES: 'true' }
  },
});
