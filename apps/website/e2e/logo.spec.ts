import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('the logo links are named and show the custom icon on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 844 });
	await page.goto(`${basePath}/`);
	await page.waitForLoadState('networkidle');

	const logo = page.getByRole('navigation').first().getByRole('link', { name: 'Godecosystem' });
	await expect(logo.locator('svg.lucide-godeco')).toBeVisible();
	await expect(logo.locator('.bg-primary svg.lucide-godeco')).toBeVisible();

	const heading = page.getByRole('heading', { name: 'Godecosystem', level: 1 });
	await expect(heading.locator('.bg-primary svg.lucide-godeco')).toBeVisible();
	await expect(heading.getByText('odecosystem', { exact: true })).toBeInViewport({ ratio: 1 });

	await page.getByRole('button', { name: 'Open navigation' }).click();
	const menuLogo = page.getByRole('dialog').getByRole('link', { name: 'Godecosystem' });
	await expect(menuLogo.locator('.bg-primary svg.lucide-godeco')).toBeVisible();
});

test('the desktop logo displays the G and wordmark', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto(`${basePath}/`);

	const logo = page.getByRole('navigation').first().getByRole('link', { name: 'Godecosystem' });
	await expect(logo.locator('.bg-primary svg.lucide-godeco')).toBeVisible();
	await expect(logo.getByText('odecosystem', { exact: true })).toBeVisible();
});

test('the G stroke meets the center block without overlapping it', async ({ page }) => {
	await page.goto(`${basePath}/`);
	const geometry = await page.locator('main h1 svg.lucide-godeco').evaluate((svg) => {
		const path = svg.querySelector('path');
		const center = svg.querySelector('rect');
		if (!path || !center) throw new Error('Logo geometry is missing');

		const end = path.getPointAtLength(path.getTotalLength());
		const strokeEdge = end.x - parseFloat(getComputedStyle(path).strokeWidth) / 2;
		const blockEdge =
			center.x.baseVal.value +
			center.width.baseVal.value +
			parseFloat(getComputedStyle(center).strokeWidth) / 2;
		return { strokeEdge, blockEdge };
	});

	expect(geometry.strokeEdge).toBeCloseTo(geometry.blockEdge);
});
