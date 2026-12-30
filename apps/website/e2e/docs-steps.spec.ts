import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('renders the Router quick start as numbered steps', async ({ page }) => {
	await page.goto(`${basePath}/docs/router/quick-start`);

	const steps = page.locator('ol[data-slot="steps"]');
	await expect(steps).toHaveCount(2);
	await expect(steps.nth(0).locator(':scope > li[data-slot="step"]')).toHaveCount(6);
	await expect(steps.nth(1).locator(':scope > li[data-slot="step"]')).toHaveCount(3);
	await expect(steps.nth(0).locator('[data-slot="step-title"]').first()).toHaveText(
		'Install Godeco Router'
	);
	await expect(page.locator('article pre')).toContainText('GodecoRouter.goto("/settings")');
});
