import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('renders addon setup guides as numbered steps', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	for (const guide of [
		{ path: 'commands/installation', count: 5 },
		{ path: 'git-version/quick-start', count: 5 },
		{ path: 'router/quick-start', count: 9 },
		{ path: 'settings/quick-start', count: 8 },
		{ path: 'ui/installation', count: 7 }
	]) {
		await page.goto(`${basePath}/docs/${guide.path}`);
		await expect(page.locator('article h1')).toBeVisible();
		await expect(page.locator('article h2').first()).toHaveText('Requirements');
		await expect(page.locator('ol[data-slot="steps"] > li[data-slot="step"]')).toHaveCount(
			guide.count
		);
		const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
		await expect(
			navigation.getByRole('link', { name: 'Introduction', exact: true }).locator('svg')
		).toHaveCount(1);
		await expect(
			navigation.getByRole('link', { name: 'Quick Start', exact: true }).locator('svg')
		).toHaveCount(1);
	}
});

test('renders release cautions as alerts', async ({ page }) => {
	await page.goto(`${basePath}/docs/git-version/exports/exporting`);
	const warning = page.locator('[data-slot="alert"][data-alert-type="warning"]');
	await expect(warning).toContainText("does not let the addon's export code cancel an export");
});

test('navigates through configured pages across groups without crossing addons', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await page.goto(`${basePath}/docs/commands`);
	const navigation = page.getByRole('navigation', { name: 'Page navigation' });
	const absoluteUrl = (path: string) => new URL(`${basePath}${path}`, page.url()).href;
	await expect(navigation.getByRole('link', { name: /^Previous:/ })).toHaveCount(0);
	const next = navigation.getByRole('link', { name: 'Next: Quick Start' });
	await expect(next).toHaveJSProperty('href', absoluteUrl('/docs/commands/installation'));
	await expect(next).toHaveAttribute('data-slot', 'button');
	await expect(next).toContainText(
		'Install Godeco Commands and create your first local command.'
	);
	const description = next.locator('span').last();
	await expect(description).toHaveCSS('white-space', 'nowrap');
	await expect(description).toHaveCSS('text-overflow', 'ellipsis');
	expect(await description.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
		true
	);
	await next.click();
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs/commands/installation$`));
	await expect(navigation.getByRole('link', { name: 'Previous: Introduction' })).toHaveJSProperty(
		'href',
		absoluteUrl('/docs/commands')
	);
	await expect(navigation.getByRole('link', { name: 'Next: Definitions' })).toHaveJSProperty(
		'href',
		absoluteUrl('/docs/commands/commands/definitions')
	);

	await page.goto(`${basePath}/docs/commands/advanced/custom-types`);
	await expect(
		navigation.getByRole('link', { name: 'Previous: Configuration' })
	).toHaveJSProperty('href', absoluteUrl('/docs/commands/advanced/configuration'));
	await expect(navigation.getByRole('link', { name: /^Next:/ })).toHaveCount(0);
});

test('switches mobile sidebar tabs without navigating until a page is selected', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await page.goto(`${basePath}/docs/commands`);
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) {
			await page.getByRole('button', { name: 'Open documentation navigation' }).click();
		}
		await expect(dialog).toBeVisible({ timeout: 1000 });
	}).toPass();

	const tab = page.getByRole('combobox', { name: 'Documentation tab' });
	const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
	await expect(tab).toContainText('Commands');
	await expect(navigation.getByRole('link', { name: 'Definitions' })).toBeVisible();
	await tab.click();
	await page.getByRole('option', { name: 'Router', exact: true }).click();

	await expect(tab).toContainText('Router');
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs/commands$`));
	await expect(navigation.getByRole('link', { name: 'Definitions' })).toHaveCount(0);
	await expect(
		navigation.getByRole('link', { name: 'Introduction', exact: true })
	).not.toHaveAttribute('aria-current', 'page');
	const quickStart = navigation.getByRole('link', { name: 'Quick Start', exact: true });
	await expect(quickStart).toHaveAttribute('href', `${basePath}/docs/router/quick-start`);
	await quickStart.click();
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs/router/quick-start$`));
	await expect(dialog).toBeHidden();
	await page.getByRole('button', { name: 'Open documentation navigation' }).click();
	await expect(tab).toContainText('Router');
	await expect(quickStart).toHaveAttribute('aria-current', 'page');

	await tab.click();
	await page.getByRole('option', { name: 'Settings', exact: true }).click();
	await expect(tab).toContainText('Settings');
	await page.goBack();
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs/commands$`));
	await expect(dialog).toBeHidden();
	await page.getByRole('button', { name: 'Open documentation navigation' }).click();
	await expect(tab).toContainText('Commands');
});
