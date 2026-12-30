import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('uses frontmatter for the page title and configured titles for the sidebar', async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto(`${basePath}/docs/router/miscellaneous/faq`);

	await expect(page.getByRole('heading', { name: 'FAQ', level: 1 })).toBeVisible();
	const sidebar = page.getByRole('navigation', { name: 'Documentation', exact: true });
	const link = sidebar.getByRole('link', { name: 'FAQ', exact: true });
	await expect(link).toBeVisible();
	await expect(link).toHaveAttribute('href', /\/docs\/router\/miscellaneous\/faq$/);
	await expect(sidebar.getByRole('link', { name: 'Introduction', exact: true })).toBeVisible();
	await expect(page).toHaveTitle('Router: FAQ | Godecosystem');
});
