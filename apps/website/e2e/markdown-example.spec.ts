import { expect, test } from 'playwright/test';

test('shows a working Markdown guide and links to the syntax showcase', async ({ page }) => {
	await page.goto('/features/markdown');
	await expect(page.getByRole('heading', { name: 'From Markdown to Svelte.' })).toBeVisible();
	const example = page.locator('#live-example');
	const preview = example.locator('article');
	await expect(preview.getByRole('heading', { name: 'Welcome to Markdown' })).toBeVisible();
	await expect(preview).toContainText('Process it on the server');
	await example.getByRole('tab', { name: 'Markdown' }).click();
	await expect(example.locator('pre[aria-label="Markdown source"]')).toContainText(
		'## Welcome to Markdown'
	);
	await example.getByRole('tab', { name: 'Preview' }).click();
	await expect(preview.getByRole('heading', { name: 'Welcome to Markdown' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Copy server load code' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Copy renderer code' })).toBeVisible();

	const components = page.locator('#components');
	await expect(components.getByText('Ready', { exact: true })).toBeVisible();
	await expect(async () => {
		if (await components.getByRole('button', { name: 'Count: 0' }).isVisible()) {
			await components.getByRole('button', { name: 'Count: 0' }).click();
		}
		await expect(components.getByRole('button', { name: 'Count: 1' })).toBeVisible({
			timeout: 1000
		});
	}).toPass();
	await components.getByRole('tab', { name: 'Markdown' }).click();
	await expect(
		components.locator('pre[aria-label="registered components Markdown"]')
	).toContainText('<MarkdownCounter />');
	await components.getByRole('tab', { name: 'Preview' }).click();
	await expect(components.getByRole('button', { name: 'Count: 1' })).toBeVisible();
	await expect(
		page.getByRole('heading', { name: 'Safe by default, deliberate by design.' })
	).toBeVisible();

	await page.getByRole('link', { name: 'Explore the syntax showcase' }).click();
	await expect(page).toHaveURL(/\/features\/markdown\/syntax$/);
	await expect(page.getByRole('heading', { name: 'Markdown syntax' })).toBeVisible();
	await page.getByRole('link', { name: 'Back to the Markdown guide' }).click();
	await expect(page).toHaveURL(/\/features\/markdown$/);
});

test('renders server-processed Markdown and navigates its live table of contents', async ({
	page
}) => {
	const hydrationErrors: string[] = [];
	page.on('console', (message) => {
		if (/hydration/i.test(message.text())) hydrationErrors.push(message.text());
	});
	page.on('pageerror', (error) => hydrationErrors.push(error.message));

	await page.setViewportSize({ width: 1280, height: 900 });
	const response = await page.goto('/features/markdown/syntax');
	expect(response?.status()).toBe(200);
	await expect(page.getByRole('heading', { name: 'Markdown syntax' })).toBeVisible();
	const toc = page.getByRole('navigation', { name: 'Table of contents' });
	await expect(toc.getByRole('link', { name: 'Headings', exact: true })).toBeVisible();
	await toc.getByRole('link', { name: 'Tables', exact: true }).click();
	await expect(page).toHaveURL(/#md-tables$/);
	await expect(page.locator('#md-tables')).toBeVisible();
	await expect(page.locator('article table')).toBeVisible();
	await expect(page.locator('article .markdown-code-token').first()).toBeVisible();
	await expect(page.locator('article input[type="checkbox"]').first()).toBeDisabled();
	await expect(page.getByRole('region', { name: 'Note' })).toContainText('Useful information');
	await expect(page.getByRole('region', { name: 'Caution' }).locator('svg')).toBeVisible();
	const group = page.locator('[data-slot="code-group"]');
	await expect(group.getByRole('tab', { name: 'npm' })).toHaveAttribute('aria-selected', 'true');
	await group.getByRole('tab', { name: 'bun' }).click();
	await expect(group.getByRole('tabpanel')).toContainText('bun install');
	await expect(page.getByText('Ready', { exact: true })).toBeVisible();
	const counter = page.getByRole('button', { name: 'Count: 0' });
	await counter.click();
	await expect(page.getByRole('button', { name: 'Count: 1' })).toBeVisible();
	expect(hydrationErrors).toEqual([]);
});

test('keeps content and table of contents usable on a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/features/markdown');
	await expect(
		page.locator('#live-example article').getByRole('heading', { name: 'Welcome to Markdown' })
	).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
	await page.goto('/features/markdown/syntax');
	const toc = page.getByRole('navigation', { name: 'Table of contents' });
	await expect(toc.getByRole('link', { name: 'Headings', exact: true })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Markdown syntax' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
});

test('renders the Markdown content without client JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto('/features/markdown');
		await expect(
			page
				.locator('#live-example article')
				.getByRole('heading', { name: 'Welcome to Markdown' })
		).toBeVisible();
		await expect(
			page.locator('#components').getByRole('button', { name: 'Count: 0' })
		).toBeVisible();
		await page.goto('/features/markdown/syntax');
		await expect(page.locator('article #md-headings')).toBeVisible();
		await expect(page.locator('article table')).toBeVisible();
		await expect(page.locator('[data-slot="code-group"]').getByRole('tabpanel')).toContainText(
			'npm install'
		);
		await expect(page.getByText('Ready', { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Count: 0' })).toBeVisible();
	} finally {
		await context.close();
	}
});
