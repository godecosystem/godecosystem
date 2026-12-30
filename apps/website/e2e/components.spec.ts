import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('expands component entries in navigation and search', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${basePath}/features/components/button`);
	const menu = page.getByRole('dialog');
	await expect(async () => {
		if (!(await menu.isVisible())) {
			await page.getByRole('button', { name: 'Open navigation' }).click();
		}
		await expect(menu).toBeVisible({ timeout: 1000 });
	}).toPass();
	await menu.getByRole('button', { name: 'Features' }).click();
	await menu.getByRole('button', { name: 'Components' }).click();
	const button = menu.getByRole('link', { name: 'Button', exact: true });
	const switchLink = menu.getByRole('link', { name: 'Switch', exact: true });
	await expect(button).toHaveAttribute('href', `${basePath}/features/components/button`);
	await expect(button).toHaveAttribute('data-active', 'true');
	await expect(switchLink).toHaveAttribute('data-active', 'false');
	await page.keyboard.press('Escape');

	await page.keyboard.press('Control+k');
	const search = page.getByRole('dialog').filter({ has: page.getByPlaceholder('Search...') });
	await search.getByPlaceholder('Search...').fill('Switch');
	const result = search.getByRole('link', { name: /Switch/ });
	await expect(result).toHaveAttribute('href', `${basePath}/features/components/switch`);
	await result.click();
	await expect(page).toHaveURL(new RegExp(`${basePath}/features/components/switch$`));
});

test('navigates documentation and shows the live example and its source', async ({ page }) => {
	await page.goto(`${basePath}/features/components`);
	await page
		.getByRole('link', { name: /Button View documentation/ })
		.first()
		.click();
	await expect(page).toHaveURL(/\/features\/components\/button$/);
	await expect(page.getByRole('heading', { name: /Button$/, level: 1 })).toBeVisible();
	const example = page.getByRole('region', { name: 'Component example' });
	await expect(example.getByRole('button', { name: 'Save' })).toBeVisible();
	await example.getByText('View source').click();
	await expect(example.locator('code')).toContainText("from '@repo/ui/button'");
	await page
		.getByRole('navigation', { name: 'Components' })
		.getByRole('link', {
			name: 'Switch',
			exact: true
		})
		.click();
	await expect(page.getByRole('heading', { name: /Switch$/, level: 1 })).toBeVisible();
	const toggle = page.getByRole('switch', { name: 'Enable notifications' });
	await expect(async () => {
		if ((await toggle.getAttribute('aria-checked')) !== 'true') await toggle.click();
		await expect(toggle).toHaveAttribute('aria-checked', 'true', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	const toc = page.getByRole('navigation', { name: 'Table of contents' });
	await expect(toc).toContainText('Example');
	await expect(toc).toContainText('Switch');
	await expect(toc).not.toContainText('Button');
});

test('serves every component example and rejects unknown slugs', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto(`${basePath}/features/components`);
	const links = await page
		.locator('main a[href*="/features/components/"]')
		.evaluateAll((anchors) =>
			anchors.flatMap((anchor) => (anchor instanceof HTMLAnchorElement ? [anchor.href] : []))
		);
	expect(links.length).toBeGreaterThan(0);
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		if (/hydration/i.test(message.text())) errors.push(message.text());
	});
	for (const link of links) {
		const response = await page.goto(link);
		expect(response?.status(), link).toBe(200);
		await expect(page.getByRole('region', { name: 'Component example' })).toBeVisible();
		await page.waitForLoadState('networkidle');
	}
	expect(errors).toEqual([]);
	expect((await page.goto(`${basePath}/features/components/not-a-component`))?.status()).toBe(
		404
	);
});

test('renders documentation and example without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto(`${basePath}/features/components/button`);
		await expect(
			page.getByRole('region', { name: 'Component example' }).getByRole('button', {
				name: 'Save'
			})
		).toBeVisible();
		await expect(page.locator('article h1')).toContainText('Button');
	} finally {
		await context.close();
	}
});

test('keeps component navigation and content usable on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${basePath}/features/components/button`);
	await expect(page.getByRole('navigation', { name: 'Components' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Component example' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
});
