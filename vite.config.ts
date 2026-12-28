import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { restaurant } from './src/data/restaurant.ts'

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export default defineConfig({
  // Relative asset paths: the build works at a domain root and in any subfolder.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'restaurant-html',
      transformIndexHtml: (html) => ({
        html: html
          .replaceAll('%BRAND%', escapeHtml(restaurant.name))
          .replaceAll('%TAGLINE%', escapeHtml(restaurant.tagline))
          .replaceAll('%CITY%', escapeHtml(restaurant.city))
          .replaceAll('%ACCENT%', escapeHtml(restaurant.accent)),
        tags: [
          {
            // The largest picture on the first screen starts loading before the script runs.
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: restaurant.hero.image.src,
              imagesrcset: restaurant.hero.image.srcSet,
              imagesizes: restaurant.hero.sizes,
              fetchpriority: 'high',
            },
            injectTo: 'head',
          },
        ],
      }),
    },
  ],
  test: { include: ['src/**/*.test.ts'] },
})
