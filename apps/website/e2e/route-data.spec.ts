import { expect, test } from 'playwright/test';

import { appConfig } from '../src/lib/shared/config/app/app.config';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('links the home page to documentation', async ({ page }) => {
	await page.goto(`${basePath}/`);
	await expect(page.getByRole('link', { name: 'Explore Documentation' })).toHaveAttribute(
		'href',
		`${basePath}/docs`
	);
});

test('serves public route data and discovers it in the static endpoints', async ({ request }) => {
	const response = await request.get(`${basePath}/__data.json?x-sveltekit-invalidated=1`);
	expect(response.ok()).toBe(true);
	const data = await response.text();
	expect(data).toContain('routeGroups');
	expect(data).toContain('Documentation');

	const sitemap = await request.get(`${basePath}/sitemap.xml`);
	expect(sitemap.ok()).toBe(true);
	expect(await sitemap.text()).toContain(`${appConfig.origin}${basePath}/docs`);

	const llms = await request.get(`${basePath}/llms.txt`);
	expect(llms.ok()).toBe(true);
	expect(await llms.text()).toContain(`[Documentation](${appConfig.origin}${basePath}/docs)`);
});

test('keeps route context and icons reactive across client navigation', async ({ page }) => {
	await page.goto(`${basePath}/`);
	const wasDark = await page.locator('html').evaluate((html) => html.classList.contains('dark'));
	await expect(async () => {
		await page.locator('header').getByRole('button', { name: 'Toggle theme' }).click();
		expect(
			await page.locator('html').evaluate((html) => html.classList.contains('dark'))
		).not.toBe(wasDark);
	}).toPass();
	await page.evaluate(async (base) => {
		const path = `${base}/src/lib/client/contexts/test/mount-route-context.ts`;
		const { mountRouteContext } = await import(/* @vite-ignore */ path);
		mountRouteContext();
	}, basePath);

	await expect(page.getByTestId('active-route')).toHaveText('Home');
	await expect(page.getByTestId('active-icon')).toHaveText('resolved');
	await expect(page.getByTestId('nested-route')).toHaveText('Example');

	await page.getByRole('button', { name: 'Navigate to example' }).click();
	await expect(page.getByTestId('active-route')).toHaveText('Example');
	await expect(page.getByTestId('active-icon')).toHaveText('resolved');

	await page.getByRole('button', { name: 'Clear route groups' }).click();
	await expect(page.getByTestId('active-route')).toHaveText('none');
});

test('renders documentation navigation in the mobile menu', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${basePath}/`);
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) {
			await page.getByRole('button', { name: 'Open navigation' }).click();
		}
		await expect(dialog).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(dialog.getByRole('link', { name: 'Home' })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Overview' })).toHaveCount(0);
	const home = await dialog.getByRole('link', { name: 'Home' }).locator('..').boundingBox();
	const documentation = await dialog
		.getByRole('button', { name: 'Documentation' })
		.locator('xpath=ancestor::li[1]')
		.boundingBox();
	expect(home).not.toBeNull();
	expect(documentation).not.toBeNull();
	if (!home || !documentation) throw new Error('Sidebar items have no layout bounds.');
	expect(Math.round(documentation.y - (home.y + home.height))).toBe(12);
	await dialog.getByRole('button', { name: 'Documentation' }).click();
	const landingLink = dialog.getByRole('link', { name: 'View All Documentation' });
	await expect(landingLink).toBeVisible();
	await landingLink.click();
	await expect(dialog).toBeHidden();
	await expect(page).toHaveURL(new RegExp(`${basePath}/docs$`));
	await page.waitForLoadState('networkidle');

	await page.getByRole('button', { name: 'Open navigation' }).click();
	await expect(dialog.getByRole('button', { name: 'Documentation' })).toHaveAttribute(
		'aria-expanded',
		'true'
	);
	await dialog.getByRole('button', { name: 'Documentation' }).click();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await page.getByRole('button', { name: 'Open navigation' }).click();
	await expect(dialog.getByRole('button', { name: 'Documentation' })).toHaveAttribute(
		'aria-expanded',
		'false'
	);
	await dialog.getByRole('button', { name: 'Documentation' }).click();
	await page.reload();
	await expect(async () => {
		if (!(await dialog.isVisible())) {
			await page.getByRole('button', { name: 'Open navigation' }).click();
		}
		await expect(dialog).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(dialog.getByRole('button', { name: 'Documentation' })).toHaveAttribute(
		'aria-expanded',
		'false'
	);
});

test('renders nested sidebar sections', async ({ page }) => {
	await page.goto(`${basePath}/`);
	await page.evaluate(async (base) => {
		const path = `${base}/src/lib/client/components/mobile-sidebar-item/test/mount-mobile-sidebar.ts`;
		const { mountMobileSidebar } = await import(/* @vite-ignore */ path);
		mountMobileSidebar();
	}, basePath);
	const sidebar = page.getByTestId('nested-sidebar');
	await sidebar.getByRole('button', { name: 'Outer' }).click();
	await expect(sidebar.locator('[data-slot="separator"]')).toBeVisible();
	await expect(sidebar.getByRole('link', { name: 'View All Outer' })).toBeVisible();
	await sidebar.getByRole('button', { name: 'Inner' }).click();
	await expect(sidebar.getByRole('link', { name: 'Nested home' })).toBeVisible();
	await sidebar.getByRole('button', { name: 'Outer' }).click();
	await sidebar.getByRole('button', { name: 'Outer' }).click();
	await expect(sidebar.getByRole('link', { name: 'Nested home' })).toBeVisible();
});

test('renders configured header navigation from server data', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto(`${basePath}/`);
	const trigger = page
		.getByRole('navigation', { name: 'Main navigation' })
		.getByRole('button', { name: 'Documentation' });
	const example = page.locator('[data-slot="navigation-menu-content-link"]').filter({
		hasText: 'View All Documentation'
	});
	await expect(async () => {
		if (!(await example.isVisible())) {
			await trigger.focus();
			await page.keyboard.press('Enter');
		}
		await expect(example).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(example).toHaveAttribute('href', `${basePath}/docs`);
	await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Home' })).toHaveAttribute(
		'href',
		`${basePath}/`
	);
});
