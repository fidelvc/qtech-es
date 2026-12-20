// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://qtech.es',
  server: {
    host: true,
    port: 4321,
  },
  integrations: [react()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Rubik',
      cssVariable: '--font-rubik',
      display: 'swap',
      fallbacks: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/Rubik-Regular.woff2'],
            weight: 400,
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    server: {
      proxy: {
        '/api': 'http://localhost:3001'
      }
    }
  }
});