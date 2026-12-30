import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('renders a 404 with the app layout and suggestions for the requested URL', async ({
	page
}) => {
	const response = await page.goto(`${basePath}/view`);

	expect(response?.status()).toBe(404);
	await expect(page).toHaveURL(new RegExp(`${basePath}/view$`));
	await expect(page.getByRole('banner')).toBeVisible();
	await expect(page.getByRole('contentinfo')).toBeVisible();
	await expect(page.getByText('Page not found')).toBeVisible();
	await expect(page.getByText('Were you looking for?')).toBeVisible();
	await expect(page.getByRole('link', { name: /View transitions/i }).last()).toHaveAttribute(
		'href',
		`${basePath}/features/view`
	);
});

test('renders the 404 page during client-side navigation', async ({ page }) => {
	await page.goto(`${basePath}/`);
	await page.evaluate((path) => {
		const link = document.createElement('a');
		link.href = path;
		link.textContent = 'Missing page';
		document.body.append(link);
	}, `${basePath}/view`);
	await page.getByRole('link', { name: 'Missing page' }).click();

	await expect(page).toHaveURL(new RegExp(`${basePath}/view$`));
	await expect(page.getByRole('banner')).toBeVisible();
	await expect(page.getByText('Page not found')).toBeVisible();
	await expect(page.getByText('Were you looking for?')).toBeVisible();
	await page
		.getByRole('link', { name: /View transitions/i })
		.last()
		.click();
	await expect(page).toHaveURL(new RegExp(`${basePath}/features/view$`));
	await expect(page.getByText('Page not found')).not.toBeVisible();
});

test('omits suggestions when the URL has no matches', async ({ page }) => {
	const response = await page.goto(`${basePath}/zzzxqv`);

	expect(response?.status()).toBe(404);
	await expect(page.getByText('Page not found')).toBeVisible();
	const wasDark = await page.locator('html').evaluate((html) => html.classList.contains('dark'));
	await expect(async () => {
		await page.getByRole('banner').getByRole('button', { name: 'Toggle theme' }).click();
		expect(
			await page.locator('html').evaluate((html) => html.classList.contains('dark'))
		).not.toBe(wasDark);
	}).toPass();
	await expect(page.getByText('Were you looking for?')).not.toBeVisible();
});
