import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('renders the Router quick start as numbered steps', async ({ page }) => {
	await page.goto(`${basePath}/docs/router/quick-start`);

	const steps = page.locator('ol[data-slot="steps"]');
	await expect(steps.locator(':scope > li[data-slot="step"]')).toHaveCount(6);
	await expect(steps.locator('[data-slot="step-title"]').first()).toHaveText('Install Godeco Router');
	await expect(steps.locator('pre')).toContainText('GodecoRouter.goto("/settings")');
});
