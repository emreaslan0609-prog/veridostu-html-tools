import fs from 'node:fs';
import { chromium } from '@playwright/test';
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {}),
  headless: true
});
const page = await browser.newPage({
  viewport: { width: 1280, height: 640 },
  deviceScaleFactor: 1
});
const logo = fs.readFileSync('favicon.svg').toString('base64');
await page.setContent(
  `<html><body style="margin:0;width:1280px;height:640px;background:#0b1220;color:white;font-family:Arial;display:flex;align-items:center"><div style="margin:80px"><img src="data:image/svg+xml;base64,${logo}" width="110"/><h1 style="font-size:66px;margin:28px 0;color:#2dd4bf">Veridostu Araçlar</h1><p style="font-size:30px">Günlük işleriniz için ücretsiz tarayıcı araçları</p><p style="font-size:24px;color:#94a3b8">tools.veridostu.com</p></div></body></html>`
);
await page.screenshot({ path: 'social-preview.png' });
for (const [size, file] of [
  [16, 'favicon-16x16.png'],
  [32, 'favicon-32x32.png'],
  [180, 'apple-touch-icon.png']
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0"><img width="${size}" height="${size}" src="data:image/svg+xml;base64,${logo}"/></body></html>`
  );
  await page.screenshot({ path: file });
}
await browser.close();
console.log('Veridostu logo, PNG simgeler ve sosyal paylaşım görseli oluşturuldu.');
