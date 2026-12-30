import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const localPython = process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
const python = existsSync('../' + localPython) ? localPython : 'python'

export default defineConfig({
  testDir: './tests',
  testIgnore: 'demo.spec.ts',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:5174', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: [
    {
      command: python + ' -m uvicorn backend.tests.smoke:app --host 127.0.0.1 --port 8001',
      cwd: '..',
      url: 'http://127.0.0.1:8001/health',
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
      env: { API_TARGET: 'http://127.0.0.1:8001' },
      url: 'http://127.0.0.1:5174',
    },
  ],
})
