// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://qtech.es',
  integrations: [react()],
  vite: {
    server: {
      proxy: {
        '/api': 'http://localhost:3001'
      }
    }
  }
});