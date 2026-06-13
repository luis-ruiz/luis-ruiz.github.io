import { test, expect } from '@playwright/test';

test('homepage loads with status 200', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
});

test('/en/ route loads', async ({ page }) => {
  const response = await page.goto('/en/');
  expect(response?.status()).toBe(200);
});

test('h1 contains "Luis Ruiz"', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Luis Ruiz');
});

test('LinkedIn link exists with correct href', async ({ page }) => {
  await page.goto('/');
  const linkedinLink = page.locator('a[href="https://linkedin.com/in/luis-ruiz"]');
  await expect(linkedinLink.first()).toBeVisible();
});

test('GitHub link exists with correct href', async ({ page }) => {
  await page.goto('/');
  const githubLink = page.locator('a[href="https://github.com/luis-ruiz"]');
  await expect(githubLink.first()).toBeVisible();
});

test('language toggle links exist (ES and EN)', async ({ page }) => {
  // ES page: should have link to EN
  await page.goto('/');
  await expect(page.locator('a[href="/en/"]')).toBeVisible();

  // EN page: should have link to ES
  await page.goto('/en/');
  await expect(page.locator('a[href="/"]')).toBeVisible();
});

test('#skills section exists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#skills')).toBeVisible();
});

test('#photography section exists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#photography')).toBeVisible();
});

test('#about section exists', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about')).toBeVisible();
});
