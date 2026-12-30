import { expect, test } from 'playwright/test';

test('preserves padding, borders, and spacing after hydration and hard reloads', async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	const session = await page.context().newCDPSession(page);
	await session.send('Network.enable');
	await session.send('Network.setCacheDisabled', { cacheDisabled: true });

	for (let reload = 0; reload < 3; reload++) {
		if (reload === 0) await page.goto('/features/view');
		else await page.reload();
		await expect(page.locator('[data-view-example="hero"]')).not.toHaveAttribute(
			'data-view-pending'
		);
		await expect(page.locator('main > section').first()).toHaveCSS('padding-left', '24px');
		await expect(page.locator('[data-slot="code-block-header"]').first()).toHaveCSS(
			'padding-left',
			'24px'
		);
		const card = page.locator('[data-view-example="repeat"]');
		await expect(card).toHaveCSS('padding-left', '32px');
		await expect(card).toHaveCSS('border-top-width', '1px');
		await expect(page.locator('main > section > div').first()).toHaveCSS('gap', '64px');
	}
});

test('links the example index to working repeating and once-only View examples', async ({
	page
}) => {
	await page.setViewportSize({ width: 1200, height: 800 });
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: async (text: string) => {
					document.documentElement.dataset.copiedSetup = text;
				}
			}
		});
	});
	await page.goto('/');
	await expect(
		page.getByRole('heading', { name: 'SvelteKit Turborepo Starter.', level: 1 })
	).toBeVisible();
	await expect(page.getByText('bun run dev')).toBeVisible();
	await page.getByRole('button', { name: 'Copy setup commands' }).click();
	await expect(page.locator('html')).toHaveAttribute(
		'data-copied-setup',
		'bun install\nbun run dev'
	);
	await expect(page.getByRole('link', { name: 'Explore components' })).toHaveAttribute(
		'href',
		'/features/components'
	);
	await expect(page.getByRole('heading', { name: 'Examples', level: 2 })).toBeVisible();
	const exampleCard = page.getByRole('link', { name: /View transitions/ });
	await expect(exampleCard).toContainText(
		'Explore scroll-triggered transitions with the View component.'
	);
	await exampleCard.click();
	await expect(page).toHaveURL(/\/examples\/view$/);
	await expect(
		page.getByRole('heading', { name: 'A little motion goes a long way.' })
	).toBeVisible();

	const repeat = page
		.locator('[data-slot="card"]')
		.filter({ hasText: 'Good things take a moment.' });
	await expect(repeat).toHaveAttribute('data-view-state', 'before');
	await repeat.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await expect(repeat).not.toHaveAttribute('data-view-state', /.+/);
	await page.evaluate(() => window.scrollTo(0, 0));
	await expect(repeat).toHaveAttribute('data-view-state', 'before');

	const once = page.locator('[data-slot="card"]').filter({ hasText: 'Looking good.' });
	await expect(once).toHaveAttribute('data-view-state', 'before');
	await once.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await expect(once).not.toHaveAttribute('data-view-state', /.+/);
	await page.evaluate(() => window.scrollTo(0, 0));
	await expect(once).not.toHaveAttribute('data-view-state', /.+/);
});

test('shows distinct entrance and exit transitions on a tall screen', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1200 });
	await page.goto('/features/view');
	const target = page.locator('[data-view-example="exit"]');
	await expect(target).toHaveAttribute('data-view-state', 'before');
	await expect(target).toHaveClass(/translate-y-8/);
	await expect(target).toHaveCSS('translate', '0px 32px');

	await target.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await expect(target).not.toHaveAttribute('data-view-state', /.+/);

	await page.setViewportSize({ width: 2560, height: 2160 });
	await target.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await expect(target).not.toHaveAttribute('data-view-state', /.+/);
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect(target).toHaveAttribute('data-view-state', 'after');
	await expect(target).toHaveClass(/-translate-x-16/);
	await expect(target).toHaveCSS('translate', '-64px');

	await page.setViewportSize({ width: 390, height: 844 });
	await target.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await expect(target).not.toHaveAttribute('data-view-state', /.+/);
	await page.evaluate(() => window.scrollBy(0, innerHeight));
	await expect(target).toHaveAttribute('data-view-state', 'after');
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
});

test('shows a basic snippet first and independent code tabs for each example', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: async (text: string) => {
					document.documentElement.dataset.copiedCode = text;
				}
			}
		});
	});
	await page.goto('/features/view');
	await expect(page.locator('[data-view-example="hero"]')).not.toHaveAttribute(
		'data-view-pending'
	);
	const basic = page.getByLabel('Basic View example', { exact: true });
	await expect(basic).toContainText('<View beforeView="opacity-0">');
	await expect(basic.locator('span[style*="color:"]').first()).toBeVisible();
	const firstLine = basic.locator('[data-slot="code-block-line"]').first();
	const background = await firstLine.evaluate((node) => getComputedStyle(node).backgroundColor);
	await firstLine.hover();
	await expect
		.poll(() => firstLine.evaluate((node) => getComputedStyle(node).backgroundColor))
		.not.toBe(background);
	expect(await basic.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(
		await basic.evaluate((node) => node.clientWidth)
	);
	const basicLines = await basic
		.locator('[data-slot="code-block-line-content"]')
		.allTextContents();
	await page.getByRole('button', { name: 'Copy Basic View example' }).click();
	await expect(page.getByRole('status').filter({ hasText: 'Copied!' })).toHaveCount(1);
	expect(await page.locator('html').getAttribute('data-copied-code')).toBe(basicLines.join('\n'));
	expect(
		await basic.evaluate((node) => {
			const examples = document.getElementById('examples');
			return (
				examples !== null &&
				Boolean(node.compareDocumentPosition(examples) & Node.DOCUMENT_POSITION_FOLLOWING)
			);
		})
	).toBe(true);

	for (const [label, codeLabel, expected] of [
		['Full journey example', 'Full journey code', 'afterView="opacity-0 -translate-x-16"'],
		['Gentle entrance example', 'Gentle entrance code', 'beforeView="opacity-0 translate-y-6"'],
		['One-time reveal example', 'One-time reveal code', 'beforeView="opacity-0 scale-90" once']
	]) {
		const tabs = page.getByRole('tablist', { name: label });
		await tabs.getByRole('tab', { name: 'Show code' }).click();
		await expect(page.getByLabel(codeLabel, { exact: true })).toBeVisible();
		await expect(page.getByLabel(codeLabel, { exact: true })).toContainText(expected);
		await expect(
			page.getByLabel(codeLabel, { exact: true }).locator('span[style*="color:"]').first()
		).toBeVisible();
		expect(
			await page.getByLabel(codeLabel, { exact: true }).evaluate((node) => node.scrollWidth)
		).toBeLessThanOrEqual(
			await page.getByLabel(codeLabel, { exact: true }).evaluate((node) => node.clientWidth)
		);
	}

	const tabs = page.getByRole('tablist', { name: 'Full journey example' });
	await tabs.getByRole('tab', { name: 'Show code' }).focus();
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('Enter');
	await expect(tabs.getByRole('tab', { name: 'Preview' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.getByLabel('Full journey code', { exact: true })).toBeHidden();
	await expect(page.getByLabel('Gentle entrance code', { exact: true })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
});

test('shows and resets the copy tooltip', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: async (text: string) => {
					document.documentElement.dataset.copiedCode = text;
				}
			}
		});
	});
	await page.goto('/features/view');
	await expect(page.locator('[data-view-example="hero"]')).not.toHaveAttribute(
		'data-view-pending'
	);
	const copy = page.getByRole('button', { name: 'Copy Basic View example' });
	await copy.hover();
	await expect(page.getByRole('tooltip')).toHaveText('Copy to clipboard');
	await copy.click();
	await expect(page.getByRole('tooltip')).toHaveText('Copied!');
	await expect(page.locator('html')).toHaveAttribute(
		'data-copied-code',
		/beforeView="opacity-0"/
	);
	await expect(page.getByRole('status').filter({ hasText: 'Copied!' })).toHaveCount(0);
	await page.mouse.move(0, 0);
	await copy.hover();
	await expect(page.getByRole('tooltip')).toHaveText('Copy to clipboard');
});

test('switches code-block backgrounds and token colors with the theme without reloading', async ({
	page
}) => {
	await page.addInitScript(() => localStorage.setItem('mode-watcher-mode', 'light'));
	await page.goto('/features/view');
	await expect(page.locator('[data-view-example="hero"]')).not.toHaveAttribute(
		'data-view-pending'
	);
	const basic = page.getByLabel('Basic View example', { exact: true });
	const figure = basic.locator('..');
	const token = basic.locator('span[style*="color:"]').first();
	await expect(token).toHaveAttribute('style', /color:light-dark\(/);
	await expect(token).not.toHaveAttribute('style', /--shiki-/);
	await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
	const lightBackground = await figure.evaluate((node) => getComputedStyle(node).backgroundColor);
	const toggle = page.getByRole('button', { name: 'Toggle theme', exact: true }).first();

	for (const [index, mode] of ['light', 'dark', 'light'].entries()) {
		if (index > 0) await toggle.click();
		await expect(page.locator('html')).toHaveCSS('color-scheme', mode);
		if (mode === 'dark') {
			await expect(figure).not.toHaveCSS('background-color', lightBackground);
		} else {
			await expect(figure).toHaveCSS('background-color', lightBackground);
		}
		const expected = await token.evaluate((node, mode) => {
			const colors = node
				.getAttribute('style')
				?.match(/color:light-dark\((#[\da-f]{6}),\s*(#[\da-f]{6})\)/i);
			const color = colors?.[mode === 'light' ? 1 : 2];
			if (!color) throw new Error(`Missing ${mode} token color`);
			const channels = [1, 3, 5].map((offset) =>
				Number.parseInt(color.slice(offset, offset + 2), 16)
			);
			return `rgb(${channels.join(', ')})`;
		}, mode);
		await expect(token).toHaveCSS('color', expected);
	}
});

test('shows the examples without JavaScript on a narrow screen', async ({ browser }) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	try {
		const page = await context.newPage();
		await page.goto('/features/view');
		for (const example of ['repeat', 'exit', 'once']) {
			await expect(page.locator(`[data-view-example="${example}"]`)).toHaveCSS(
				'opacity',
				'1'
			);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			390
		);
	} finally {
		await context.close();
	}
});
