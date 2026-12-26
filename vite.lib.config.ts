import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const banner = `/*! Pixel Objects by massolinii, Copyright 2026 Massimiliano Esposito (Massolinii), MIT License: https://opensource.org/license/mit
 * Contains the font Pixelify Sans, Copyright 2021 The Pixelify Sans Project Authors
 * (https://github.com/eifetx/Pixelify-Sans), SIL Open Font License 1.1: https://openfontlicense.org */`

/** lib/index.js is for npm; lib/pixel-objects.js is one file for a script tag, also offered by the page as a download. */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'lib',
    lib: { entry: 'src/lib.ts', name: 'PixelObjects', formats: ['es', 'iife'], fileName: format => format === 'es' ? 'index.js' : 'pixel-objects.js' },
    rolldownOptions: { output: { postBanner: banner } },
  },
  plugins: [{ name: 'download', closeBundle() { copyFileSync('lib/pixel-objects.js', 'public/pixel-objects.js') } }],
})
