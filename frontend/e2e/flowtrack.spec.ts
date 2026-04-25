import { expect, test } from '@playwright/test';

test('login opens dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('email-input').fill('manager@flowtrack.local');
  await page.getByTestId('password-input').fill('password123');
  await page.getByTestId('login-submit').click();

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('creates and deletes a task', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-submit').click();
  await page.goto('/tasks');

  await page.getByTestId('task-title-input').fill('Playwright created task');
  await page.getByTestId('create-task-submit').click();
  const card = page.getByText('Playwright created task').locator('xpath=ancestor::a[contains(@class, "task-card")]');

  await expect(card).toBeVisible();
  await card.getByTestId('delete-task').click();
  await expect(page.getByText('Playwright created task')).toBeHidden();
});

test('filters task cards', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-submit').click();
  await page.goto('/tasks');

  await page.getByTestId('task-search').fill('sensor');
  await expect(page.getByText('Calibrate assembly line sensors')).toBeVisible();
});
