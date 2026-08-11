const { test, expect } = require('@playwright/test');

test('Resume application home page loads successfully', async ({ page }) => {

  await page.goto('/');

  await expect(page.locator('#submit-btn')).toBeVisible();

  await expect(page.locator('#full_name')).toBeVisible();

  await expect(page.locator('#email')).toBeVisible();

});
