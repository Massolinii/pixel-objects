import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:5182',
    channel: process.env.BROWSER_CHANNEL,
  },
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 5182 --strictPort',
    url: 'http://127.0.0.1:5182/tests/forms.html',
  },
})
