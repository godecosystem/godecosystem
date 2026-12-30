import { expect, test } from 'playwright/test';

import { appConfig } from '../src/lib/shared/config/app/app.config.js';

const basePath = process.env.SITE_BASE_PATH ?? '';
const canonical = (path: string) => new URL(`${basePath}${path}`, appConfig.origin).href;
const description = 'Discover command scripts from configured directories and export them safely.';

test('exposes a crawlable square favicon on the home page', async ({ page, request }) => {
	await page.goto(`${basePath}/`);
	const icon = page.locator('head link[rel="icon"]');
	await expect(icon).toHaveCount(1);
	await expect(icon).toHaveAttribute('type', 'image/png');
	await expect(icon).toHaveAttribute('sizes', '96x96');

	const href = await icon.getAttribute('href');
	if (!href) throw new Error('Favicon URL is missing');
	const response = await request.get(new URL(href, page.url()).href);
	expect(response.ok()).toBe(true);
	expect(response.headers()['content-type']).toContain('image/png');
	const png = await response.body();
	expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
	expect(png.readUInt32BE(16)).toBe(96);
	expect(png.readUInt32BE(20)).toBe(96);

	const source = await request.get(new URL('favicon.svg', new URL(href, page.url())).href);
	expect(source.ok()).toBe(true);
	const shapes = await page.evaluate(
		(svgSource) => {
			const sourceLogo = new DOMParser()
				.parseFromString(svgSource, 'image/svg+xml')
				.querySelector('svg svg');
			const siteLogo = document.querySelector('main h1 svg.lucide-godeco');
			if (!sourceLogo || !siteLogo) throw new Error('Logo SVG is missing');

			const geometry = (svg: Element) => ({
				path: svg.querySelector('path')?.getAttribute('d'),
				blocks: Array.from(svg.querySelectorAll('rect'), (rect) =>
					['x', 'y', 'width', 'height', 'rx'].map((name) => rect.getAttribute(name))
				)
			});
			return { favicon: geometry(sourceLogo), logo: geometry(siteLogo) };
		},
		await source.text()
	);
	expect(shapes.favicon).toEqual(shapes.logo);
});

test('renders unique page metadata and canonical URLs in the server response', async ({
	request
}) => {
	for (const item of [
		{
			path: '/',
			title: 'Godot Addons and Documentation | Godecosystem',
			description:
				'Discover Godot addons for routing, settings, commands, UI, and Git versioning.'
		},
		{
			path: '/docs',
			title: 'Documentation | Godecosystem',
			description: 'Browse guides and reference documentation for Godeco Godot addons.'
		},
		{
			path: '/docs/commands/integration/discovery',
			title: 'Commands: Command discovery | Godecosystem',
			description
		}
	]) {
		const response = await request.get(`${basePath}${item.path}`);
		expect(response.ok()).toBe(true);
		const html = await response.text();
		expect(html.match(/<title>/g)).toHaveLength(1);
		expect(html).toContain(`<title>${item.title}</title>`);
		expect(html.match(/name="description"/g)).toHaveLength(1);
		expect(html).toContain(`content="${item.description}"`);
		expect(html.match(/rel="canonical"/g)).toHaveLength(1);
		expect(html).toContain(`href="${canonical(item.path)}"`);
		expect(html).toContain(`content="${canonical('/og.png')}"`);
		expect(html).toContain('"@type": "WebPage"');
	}

	const sitemap = await (await request.get(`${basePath}/sitemap.xml`)).text();
	expect(sitemap).toContain(`<loc>${canonical('/docs/commands')}</loc>`);
	expect(sitemap).toContain(`<loc>${canonical('/docs/commands/integration/discovery')}</loc>`);
	expect(sitemap).not.toContain('[...slug]');
});

test('keeps the search description separate from the SEO description', async ({ page }) => {
	await page.goto(`${basePath}/`);
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();
	await expect(dialog.getByRole('treeitem', { name: /^Home / })).toContainText(
		'Explore Godecosystem addons and templates for building Godot projects.'
	);
});

test('updates metadata without duplicates during client navigation', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto(`${basePath}/`);
	await page.getByRole('link', { name: 'Explore Documentation' }).click();
	await page.getByRole('link', { name: 'Commands', exact: true }).click();
	const navigation = page.getByRole('navigation', { name: 'Documentation', exact: true });
	await navigation.getByRole('link', { name: 'Discovery', exact: true }).click();

	await expect(page).toHaveTitle('Commands: Command discovery | Godecosystem');
	await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
	await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
		'content',
		description
	);
	await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
		'href',
		canonical('/docs/commands/integration/discovery')
	);
	await expect(page.locator('head meta[property="og:title"]')).toHaveCount(1);
	await page.goBack();
	await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
		'href',
		canonical('/docs/commands')
	);
	await page.goBack();
	await expect(page).toHaveTitle('Documentation | Godecosystem');
	await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
	await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
		'href',
		canonical('/docs')
	);
});
