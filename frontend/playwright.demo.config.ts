import { defineConfig } from '@playwright/test'

const live = process.env.DEMO_URL
export default defineConfig({
  testDir: './tests',
  testMatch: 'demo.spec.ts',
  use: { baseURL: live || 'http://127.0.0.1:5182/' },
  webServer: live ? undefined : {
    command: 'npm run dev -- --mode demo --host 127.0.0.1 --port 5182 --strictPort',
    url: 'http://127.0.0.1:5182/',
  },
})
