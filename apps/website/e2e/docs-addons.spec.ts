import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('renders addon setup guides as numbered steps', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	for (const guide of [
		{ path: 'commands/installation', title: 'Quick Start', count: 3 },
		{ path: 'git-version/quick-start', title: 'Quick Start', count: 4 },
		{ path: 'router/quick-start', title: 'Quick Start', count: 6 },
		{ path: 'settings/quick-start', title: 'Quick Start', count: 6 },
		{ path: 'ui/installation', title: 'Quick Start', count: 4 }
	]) {
		await page.goto(`${basePath}/docs/${guide.path}`);
		await expect(page.locator('article').getByRole('heading', { name: guide.title, level: 1 })).toBeVisible();
		await expect(page.locator('ol[data-slot="steps"] > li[data-slot="step"]')).toHaveCount(guide.count);
		const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
		await expect(navigation.getByRole('link', { name: 'Introduction', exact: true }).locator('svg')).toHaveCount(1);
		await expect(navigation.getByRole('link', { name: 'Quick Start', exact: true }).locator('svg')).toHaveCount(1);
	}
});

test('renders release cautions as alerts', async ({ page }) => {
	await page.goto(`${basePath}/docs/git-version/exports/exporting`);
	const warning = page.locator('[data-slot="alert"][data-alert-type="warning"]');
	await expect(warning).toContainText('cannot cancel an export');
});

test('navigates through configured pages across groups without crossing addons', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await page.goto(`${basePath}/docs/commands`);
	const navigation = page.getByRole('navigation', { name: 'Page navigation' });
	const absoluteUrl = (path: string) => new URL(`${basePath}${path}`, page.url()).href;
	await expect(navigation.getByRole('link', { name: /^Previous:/ })).toHaveCount(0);
	const next = navigation.getByRole('link', { name: 'Next: Quick Start' });
	await expect(next).toHaveJSProperty('href', absoluteUrl('/docs/commands/installation'));
	await expect(next).toHaveAttribute('data-slot', 'button');
	await expect(next).toContainText('Install Godeco Commands and create your first local command.');
	const description = next.locator('span').last();
	await expect(description).toHaveCSS('white-space', 'nowrap');
	await expect(description).toHaveCSS('text-overflow', 'ellipsis');
	expect(await description.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
	await next.click();
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs/commands/installation$`));
	await expect(navigation.getByRole('link', { name: 'Previous: Introduction' }))
		.toHaveJSProperty('href', absoluteUrl('/docs/commands'));
	await expect(navigation.getByRole('link', { name: 'Next: Definitions' }))
		.toHaveJSProperty('href', absoluteUrl('/docs/commands/commands/definitions'));

	await page.goto(`${basePath}/docs/commands/advanced/custom-types`);
	await expect(navigation.getByRole('link', { name: 'Previous: Configuration' }))
		.toHaveJSProperty('href', absoluteUrl('/docs/commands/advanced/configuration'));
	await expect(navigation.getByRole('link', { name: /^Next:/ })).toHaveCount(0);
});
