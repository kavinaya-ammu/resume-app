const { test, expect } = require('@playwright/test');

test('Submit a new resume successfully', async ({ page }) => {
  await page.goto('/');

  await page.fill('#full_name', 'Charles DevOps');
  await page.fill('#email', 'charles@example.com');
  await page.fill('#phone', '9876543210');
  await page.fill('#location', 'Chennai');
  await page.fill('#summary', 'Senior DevOps Engineer');
  await page.fill('#skills', 'Docker, Kubernetes, Jenkins, AWS');
  await page.fill('#experience', '15 years');
  await page.fill('#education', 'B.E Computer Science');
  await page.fill('#linkedin', 'https://linkedin.com/in/charles');
  await page.fill('#github', 'https://github.com/charles');

  await page.click('#submit-btn');

  await expect(page.locator('#toast')).toHaveClass('success');
  await expect(page.locator('#toast')).toContainText('Profile saved!');
  await expect(page.locator('#full_name')).toHaveValue('');
});
