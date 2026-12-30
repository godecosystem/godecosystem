import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('accounts for the docs header only at the lg breakpoint', async ({ page }) => {
	await page.goto(`${basePath}/docs/router`);
	await page.evaluate(() => {
		const probe = document.createElement('div');
		probe.id = 'docs-header-spacing-probe';
		probe.style.position = 'fixed';
		probe.style.top = 'var(--spacing-docs-header-total)';
		probe.style.left = 'var(--spacing-combined-header-total)';
		document.body.append(probe);
	});

	for (const width of [1023, 1024]) {
		await page.setViewportSize({ width, height: 800 });
		const spacing = await page.locator('#docs-header-spacing-probe').evaluate((element) => {
			const style = getComputedStyle(element);
			return {
				docs: parseFloat(style.top),
				combined: parseFloat(style.left),
				rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
			};
		});
		const docs = width >= 1024 ? 2.5 * spacing.rem + 1 : 0;
		expect(spacing.docs).toBe(docs);
		expect(spacing.combined).toBe(3.5 * spacing.rem + 1 + docs);
	}
});
