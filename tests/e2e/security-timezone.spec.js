import { expect, test } from '@playwright/test';
import fs from 'node:fs';

test.beforeEach(async ({ context }) => {
  await context.route(/^https:\/\//, (route) => route.fulfill({ status: 204, body: '' }));
});

test('removed unsafe tools cannot return through catalog or source', async () => {
  const removed = [
    'dev/html-preview',
    'dev/js-playground',
    'dev/excel-viewer',
    'media/svg-editor',
    'media/svg-to-png',
    'media/svg-render',
    'media/pdf-to-image',
    'media/pdf-split',
    'media/pdf-merge',
    'media/pdf-compress',
    'text/html-markdown',
    'text/richtext-to-plain'
  ];
  const catalog = fs.readFileSync('tools.json', 'utf8');
  for (const tool of removed) {
    expect(fs.existsSync(`tools/${tool}.html`)).toBe(false);
    expect(catalog).not.toContain(`tools/${tool}.html`);
  }
});

for (const path of [
  '/tools/time/timezone-converter.html',
  '/tools/travel/timezone-converter.html'
]) {
  test(`Istanbul defaults and real source-zone conversion: ${path}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(path);
    const travel = path.includes('/travel/');
    const source = page.locator(travel ? '#fromTz' : '#sourceTimezone');
    await expect(source).toHaveValue('Europe/Istanbul');
    expect(await source.innerText()).not.toMatch(/[\u3400-\u9fff]/);
    await page.locator(travel ? '#fromTime' : '#inputTime').fill('2026-12-13T12:00');
    await page.evaluate(() => globalThis.convertTime());
    if (travel) await expect(page.locator('#toTime')).toHaveText('09:00:00');
    else
      await expect(
        page.locator('.timezone-card').filter({ hasText: 'Londra' }).locator('.tz-time-value')
      ).toContainText('09:00');
    const converted = await page.evaluate(() => [
      globalThis.VeridostuTime.wallTimeToDate(
        '2026-07-01T12:00',
        'America/New_York'
      )?.toISOString(),
      globalThis.VeridostuTime.wallTimeToDate(
        '2026-12-13T12:00',
        'America/New_York'
      )?.toISOString(),
      globalThis.VeridostuTime.wallTimeToDate('2026-03-08T02:30', 'America/New_York')
    ]);
    expect(converted).toEqual(['2026-07-01T16:00:00.000Z', '2026-12-13T17:00:00.000Z', null]);
    expect(errors).toEqual([]);
  });
}

test('world clock renders Turkish dates and Istanbul', async ({ page }) => {
  await page.goto('/tools/time/world-clock.html');
  await expect(page.locator('#clocks')).toContainText('İstanbul');
  expect(await page.locator('#clocks').innerText()).not.toMatch(/[\u3400-\u9fff]/);
});

for (const [path, selector] of [
  ['/tools/travel/world-clock.html', '#timezoneSelect'],
  ['/tools/productivity/timezone-meeting.html', '#baseTimezone']
]) {
  test(`secondary time tools have Turkish options: ${path}`, async ({ page }) => {
    await page.goto(path);
    expect(await page.locator(selector).innerText()).not.toMatch(/[\u3400-\u9fff]/);
    await expect(page.locator(selector)).toContainText(/İstanbul|Türkiye/);
  });
}
