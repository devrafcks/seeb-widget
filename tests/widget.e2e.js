import { expect, test } from '@playwright/test';
import { behavior, open } from './behavior.js';
import { fakeVoice, features, readsAloud } from './features.js';

let outside;
test.beforeEach(async ({ page }) => {
  outside = [];
  page.on('request', (request) => /^https?:/.test(request.url()) && !request.url().startsWith('http://localhost:4181/') && outside.push(request.url()));
});
test.afterEach(() => expect(outside, 'nenhum pedido a outro servidor').toEqual([]));

for (const [name, run] of Object.entries(behavior)) {
  test(name, async ({ page }) => {
    await page.goto('/site');
    await run(page);
  });
}

for (const [name, run] of Object.entries(features)) {
  test(name, async ({ page }) => {
    await page.goto('/recursos');
    await run(page);
  });
}

test('lê em voz alta, troca de voz no meio e lê só a seleção', async ({ page }) => {
  await page.addInitScript(fakeVoice);
  await page.goto('/recursos');
  await readsAloud(page, (code) => page.evaluate(code));
});

test('funciona com política de segurança rígida', async ({ page }) => {
  const errors = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/restrito');
  await open(page);
  await page.getByRole('button', { name: 'Negrito', exact: true }).click();
  await page.getByRole('button', { name: 'Fonte legível' }).click();
  expect(await page.locator('#text').evaluate((e) => [getComputedStyle(e).fontWeight, getComputedStyle(e).fontFamily.includes('SeeB'), document.fonts.check('16px "SeeB Atkinson"')])).toEqual(['700', true, true]);
  expect(errors.filter((text) => !text.includes('favicon'))).toEqual([]);
});

test('página que já é escura não vira clara', async ({ page }) => {
  await page.goto('/site');
  await page.evaluate(() => (document.body.style.background = '#101216'));
  await open(page);
  await page.getByRole('button', { name: 'Modo escuro' }).click();
  expect(await page.locator('html').evaluate((e) => getComputedStyle(e).filter)).toBe('none');
  await expect(page.getByText('Esta página já é escura')).toBeVisible();
});

test('volta se o site refizer o documento', async ({ page }) => {
  await page.goto('/site');
  await page.locator('.launcher').waitFor();
  await page.evaluate(() => document.querySelector('seeb-widget').remove());
  await expect(page.locator('.launcher')).toBeVisible();
  await expect(page.locator('seeb-widget')).toHaveCount(1);
});
