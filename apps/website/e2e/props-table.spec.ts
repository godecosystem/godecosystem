import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('wraps property details on desktop and reveals them on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${basePath}/features/components/button`);
	await page.waitForLoadState('networkidle');
	await expect(page.getByRole('region', { name: 'Component example' })).toHaveCount(1);
	await expect(page.locator('article [data-slot="example-preview"]')).toHaveCount(1);
	const table = page
		.locator('article table')
		.filter({ hasText: /Property\s*Type\s*Description\s*Default/ });
	await expect(table.getByRole('columnheader', { name: 'Type' })).toBeVisible();
	await expect(table.getByRole('cell', { name: 'ButtonVariant' })).toBeVisible();
	const border = await table.getByRole('rowheader', { name: 'variant' }).evaluate((element) => {
		const style = getComputedStyle(element);
		return { width: style.borderBottomWidth, style: style.borderBottomStyle };
	});
	expect(border).toEqual({ width: '1px', style: 'solid' });
	expect(await table.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
		true
	);

	const container = table.locator('..');
	await container.evaluate((element) => (element.style.width = '639px'));
	await expect(table.getByRole('button', { name: 'variant details' })).toBeVisible();
	await expect(table.getByRole('columnheader', { name: 'Type' })).toBeHidden();
	await container.evaluate((element) => (element.style.width = '640px'));
	await expect(table.getByRole('columnheader', { name: 'Type' })).toBeVisible();
	await expect(table.getByRole('button', { name: 'variant details' })).toBeHidden();
	await container.evaluate((element) => (element.style.width = ''));

	await page.setViewportSize({ width: 320, height: 800 });
	const trigger = table.getByRole('button', { name: 'variant details' });
	await expect(trigger).toBeVisible();
	await expect(table.getByRole('columnheader', { name: 'Type' })).toBeHidden();
	const dialog = page.getByRole('dialog', { name: 'Property details' });
	await expect(async () => {
		if (!(await dialog.isVisible())) await trigger.click();
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();
	await expect(dialog).toContainText('ButtonVariant');
	await expect(dialog).toContainText('Visual style');
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	expect(await table.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
		true
	);
});

test('keeps property details available without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 320, height: 800 }
	});
	try {
		const page = await context.newPage();
		await page.goto(`${basePath}/features/components/button`);
		await expect(page.getByRole('columnheader', { name: 'Type' })).toBeVisible();
		await expect(page.getByRole('cell', { name: 'ButtonVariant' })).toBeVisible();
		const values = page.getByRole('cell', { name: 'ButtonVariant' }).locator('noscript');
		await expect(values).toBeVisible();
		expect(await values.textContent()).toContain("'outline-background'");
		const table = page.locator('article table').first();
		expect(await table.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
			true
		);
	} finally {
		await context.close();
	}
});

test('shows named type values on hover and keyboard focus', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${basePath}/features/components/badge`);
	await page.waitForLoadState('networkidle');
	const table = page.locator('article table').first();
	const trigger = table.getByRole('button', { name: 'BadgeVariant values' });
	await expect(table.getByRole('row', { name: /variant/ })).toContainText('Visual style preset.');
	await trigger.hover();
	const tooltip = page.getByRole('tooltip');
	await expect(tooltip).toBeVisible();
	for (const value of ['default', 'secondary', 'success', 'warning', 'flat']) {
		await expect(tooltip).toContainText(`'${value}'`);
	}
	await page.mouse.move(0, 0);
	await expect(tooltip).toBeHidden();
	await trigger.focus();
	await expect(tooltip).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip).toBeHidden();
});

test('shows named type values in mobile property details', async ({ browser }) => {
	const context = await browser.newContext({
		hasTouch: true,
		isMobile: true,
		viewport: { width: 320, height: 800 }
	});
	try {
		const page = await context.newPage();
		await page.goto(`${basePath}/features/components/badge`);
		await page.waitForLoadState('networkidle');
		const trigger = page.getByRole('button', { name: 'variant details' });
		await trigger.evaluate((element) =>
			element.scrollIntoView({ block: 'center', behavior: 'instant' })
		);
		const dialog = page.getByRole('dialog', { name: 'Property details' });
		await expect(async () => {
			if (!(await dialog.isVisible())) await trigger.tap();
			await expect(dialog).toBeVisible({ timeout: 500 });
		}).toPass();
		await expect(dialog).toContainText("'success'");
		await expect(dialog).toContainText("'warning'");
	} finally {
		await context.close();
	}
});

test('renders examples that use namespace imports', async ({ page }) => {
	for (const slug of [
		'alert',
		'button-group',
		'card',
		'collapsible',
		'input',
		'marker',
		'sidebar',
		'steps',
		'tooltip'
	]) {
		const response = await page.goto(`${basePath}/features/components/${slug}`);
		expect(response?.status(), slug).toBe(200);
		await expect(page.getByRole('region', { name: 'Component example' }), slug).toBeVisible();
	}
});
