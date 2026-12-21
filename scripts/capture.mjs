import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined,
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto(process.env.APP_URL || 'http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Project board' }).waitFor();
  await page.locator('.task-card').first().waitFor();
  await mkdir('docs', { recursive: true });
  await page.screenshot({ path: 'docs/project-board.png', fullPage: true });
  console.log('Saved docs/project-board.png');
} finally {
  await browser.close();
}

