import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

for (const slug of ['commands', 'commands/integration/discovery']) {
	test(`opens the Markdown document for ${slug}`, async ({ page, request }) => {
		const errors: Error[] = [];
		page.on('pageerror', (error) => errors.push(error));
		await page.goto(`${basePath}/docs/${slug}`);
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: 'More page actions' }).click();
		const markdownPath = `${basePath}/docs/${slug}.md`;
		const markdownPagePromise = page.waitForEvent('popup');
		await page.getByRole('menuitem', { name: /View as Markdown/ }).click();
		const markdownPage = await markdownPagePromise;
		await markdownPage.waitForLoadState('load');
		expect(new URL(markdownPage.url()).pathname).toBe(markdownPath);
		const response = await request.get(markdownPath);
		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toContain('text/markdown');
		expect(await response.text()).toContain('title:');
		expect(errors).toEqual([]);
	});
}

test('offers GitHub, Markdown, copy, and AI actions for the current page', async ({
	page,
	context,
	request
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto(`${basePath}/docs/commands/installation`);
	await page.waitForLoadState('networkidle');

	const header = page.locator('article > header');
	const github = header.getByRole('link', { name: 'View Addon on GitHub' });
	await expect(github).toHaveAttribute('href', 'https://github.com/godecosystem/godeco-commands');
	await expect(github.locator('svg')).toHaveCount(1);

	const markdownUrl = `${basePath}/docs/commands/installation.md`;
	const source = await (await request.get(markdownUrl)).text();
	await header.getByRole('button', { name: 'Copy Page' }).click();
	await expect(header.getByRole('button', { name: 'Copied!' })).toBeVisible();
	const copiedSource = await page.evaluate(() => navigator.clipboard.readText());
	expect(copiedSource.replace(/\r\n/g, '\n')).toBe(source.replace(/\r\n/g, '\n'));

	await header.getByRole('button', { name: 'More page actions' }).click();
	const menu = page.getByRole('menu');
	const markdownLink = menu.getByRole('menuitem', { name: /View as Markdown/ });
	await expect(markdownLink).toHaveAttribute('href', markdownUrl);
	await expect(markdownLink).toHaveAttribute('data-sveltekit-reload');
	await expect(
		menu.getByRole('menuitem', { name: /View as Markdown/ }).locator('svg.lucide-markdown')
	).toHaveCount(1);
	for (const [label, origin, icon] of [
		['ChatGPT', 'https://chatgpt.com', 'chatgpt'],
		['Claude', 'https://claude.ai', 'claude']
	]) {
		const item = menu.getByRole('menuitem', {
			name: `Open in ${label} Search with this page URL`
		});
		await expect(item.locator(`svg.lucide-${icon}`)).toHaveCount(1);
		await expect(item).toHaveAttribute('target', '_blank');
		await expect(item).toHaveAttribute('rel', 'noopener noreferrer');
		const href = await item.getAttribute('href');
		if (!href) throw new Error(`Missing ${label} URL`);
		const url = new URL(href);
		expect(url.origin).toBe(origin);
		expect(url.searchParams.get('q')).toContain(
			new URL(`${basePath}/docs/commands/installation`, page.url()).href
		);
	}

	await page.evaluate(() => navigator.clipboard.writeText(''));
	await menu.getByRole('menuitem', { name: /Copy Page/ }).click();
	await expect
		.poll(async () =>
			(await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')
		)
		.toBe(source.replace(/\r\n/g, '\n'));
	await header.getByRole('button', { name: 'More page actions' }).click();
	const markdownPagePromise = page.waitForEvent('popup');
	await menu.getByRole('menuitem', { name: /View as Markdown/ }).click();
	const markdownPage = await markdownPagePromise;
	await expect(markdownPage).toHaveURL(
		new RegExp(`${basePath}/docs/commands/installation\\.md$`)
	);
	expect(source).toContain('Install');
});

test('highlights action icons on pointer and keyboard navigation', async ({ page }) => {
	await page.goto(`${basePath}/docs/commands/installation`);
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: 'More page actions' }).click();

	const colors = await page.evaluate(() => {
		const probe = document.createElement('span');
		document.body.append(probe);
		probe.className = 'text-foreground';
		const foreground = getComputedStyle(probe).color;
		probe.className = 'text-muted-foreground';
		const muted = getComputedStyle(probe).color;
		probe.remove();
		return { foreground, muted };
	});
	expect(colors.foreground).not.toBe(colors.muted);

	const menu = page.getByRole('menu');
	const actions = [
		menu.getByRole('menuitem', { name: /Copy Page/ }),
		menu.getByRole('menuitem', { name: /View as Markdown/ }),
		menu.getByRole('menuitem', { name: /Open in ChatGPT/ }),
		menu.getByRole('menuitem', { name: /Open in Claude/ })
	];
	for (const action of actions) {
		await action.hover();
		await expect(action).toHaveAttribute('data-highlighted', '');
		await expect(action.locator('svg').first()).toHaveCSS('color', colors.foreground);
	}

	await actions[0].hover();
	await page.keyboard.press('ArrowDown');
	await expect(actions[1]).toHaveAttribute('data-highlighted', '');
	await expect(actions[1].locator('svg').first()).toHaveCSS('color', colors.foreground);
	await expect(actions[0].locator('svg').first()).toHaveCSS('color', colors.muted);
});
