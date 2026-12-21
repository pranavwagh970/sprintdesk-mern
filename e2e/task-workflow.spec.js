import { test, expect } from '@playwright/test';

test('create, move, filter, edit and delete a task', async ({ page, request }) => {
  const title = 'Browser workflow ' + Date.now();
  let id;
  try {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Project board' })).toBeVisible();
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('Description').focus();
    await page.getByRole('button', { name: 'Create task' }).click();
    await expect(page.getByLabel('Task title')).toBeFocused();
    await page.getByLabel('Task title').fill(title);
    await page.getByLabel('Description').fill('Created by the browser workflow test.');
    await page.getByLabel('Priority', { exact: true }).selectOption('High');
    await page.getByLabel('Category').selectOption('Engineering');
    const responsePromise = page.waitForResponse((response) =>
      response.url().endsWith('/api/tasks') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Create task' }).click();
    const response = await responsePromise;
    expect(response.status()).toBe(201);
    id = (await response.json()).data._id;
    await expect(page.getByRole('button', { name: title, exact: true })).toBeVisible();

    const card = page.locator('.task-card').filter({ hasText: title });
    const progress = page.locator('.lane').filter({ has: page.getByRole('heading', { name: 'In progress', exact: true }) });
    await card.dragTo(progress.locator('.lane-header'));
    await expect(progress.getByRole('button', { name: title, exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Task list' }).click();
    await page.getByPlaceholder('Search tasks...').fill(title);
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByRole('button', { name: title, exact: true }).click();
    await page.getByLabel('Status').selectOption('Done');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.locator('tbody tr')).toContainText('Done');
    await page.getByRole('button', { name: title, exact: true }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('button', { name: 'Yes, delete' }).click();
    await expect(page.getByText('No tasks match your filters.')).toBeVisible();
    id = undefined;
  } finally {
    if (id) await request.delete('/api/tasks/' + id);
  }
});

