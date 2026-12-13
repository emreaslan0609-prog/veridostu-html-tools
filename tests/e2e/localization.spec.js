import { expect, test } from '@playwright/test';

test('Turkish interface preserves user input and translates dynamic controls locally', async ({
  page
}) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ status: 204, body: '' }));
  await page.goto('/tools/dev/base64');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  const original = '你好，世界 — Türkçe: ığüşöç';
  await page.locator('#input').fill(original);
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.id = 'translation-probe';
    button.textContent = '复制';
    button.setAttribute('title', '复制成功');
    document.body.append(button);
    const code = document.createElement('pre');
    code.id = 'translation-code';
    code.textContent = '复制成功';
    document.body.append(code);
    const custom = document.createElement('div');
    custom.setAttribute('data-no-translate', '');
    custom.id = 'translation-excluded';
    custom.textContent = '复制成功';
    document.body.append(custom);
  });
  await expect(page.locator('#translation-probe')).toHaveText('Kopyala');
  await expect(page.locator('#translation-probe')).toHaveAttribute('title', 'Kopyalandı');
  await expect(page.locator('#translation-code')).toHaveText('复制成功');
  await expect(page.locator('#translation-excluded')).toHaveText('复制成功');
  await expect(page.locator('#input')).toHaveValue(original);
});

test('Veridostu homepage fits desktop and mobile and links to the owned repository', async ({
  page
}) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ status: 204, body: '' }));
  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 1000 }],
    ['mobile', { width: 390, height: 844 }]
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Veridostu Araçlar');
    await expect(page.locator('footer a')).toHaveAttribute(
      'href',
      'https://github.com/emreaslan0609-prog/veridostu-html-tools'
    );
    await expect(page.locator('.tool-card').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= globalThis.innerWidth + 1)
    ).toBe(true);
    await page.screenshot({ path: `screenshots/veridostu-home-${name}.png` });
  }
});
