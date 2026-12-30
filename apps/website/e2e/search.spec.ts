import { expect, test } from 'playwright/test';

test('aligns result icons with group labels without covering the tree guide', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();

	const tree = dialog.getByRole('tree');
	const result = tree.getByRole('treeitem', { name: /^Introduction / }).first();
	const groupLabel = tree
		.locator('[data-slot="tree-group-trigger"][data-tree-level="2"]')
		.filter({ hasText: 'Commands' })
		.locator(':scope > span');
	const border = result.locator('xpath=../..').locator(':scope > [data-slot="tree-border"]');

	await expect(result).toBeVisible();
	await expect(groupLabel).toBeVisible();
	for (const size of [16, 24, 32]) {
		await tree.evaluate(
			(element, value) => element.style.setProperty('--tree-icon-size', `${value}px`),
			size
		);
		const iconBox = await result
			.locator(':scope > span > span:first-child > svg')
			.boundingBox();
		const titleBox = await result
			.locator(':scope > span > span:first-child > span')
			.boundingBox();
		const descriptionBox = await result.locator('.line-clamp-2').boundingBox();
		const labelBox = await groupLabel.boundingBox();
		const rowBox = await result.boundingBox();
		const borderBox = await border.boundingBox();
		expect(iconBox).not.toBeNull();
		expect(titleBox).not.toBeNull();
		expect(descriptionBox).not.toBeNull();
		expect(labelBox).not.toBeNull();
		expect(rowBox).not.toBeNull();
		expect(borderBox).not.toBeNull();
		if (!iconBox || !titleBox || !descriptionBox || !labelBox || !rowBox || !borderBox)
			throw new Error('Missing tree geometry');
		expect(Math.abs(iconBox.x - labelBox.x)).toBeLessThan(1);
		expect(
			Math.abs(iconBox.y + iconBox.height / 2 - (titleBox.y + titleBox.height / 2))
		).toBeLessThan(1);
		expect(Math.abs(descriptionBox.x - iconBox.x)).toBeLessThan(1);
		expect(descriptionBox.y).toBeGreaterThanOrEqual(iconBox.y + iconBox.height);
		expect(rowBox.x).toBeGreaterThan(borderBox.x + borderBox.width);
	}
	const quickStart = tree.getByRole('treeitem', { name: /^Quick Start / }).first();
	await expect(quickStart.locator('xpath=..')).toHaveCSS('margin-bottom', '16px');
});

test('shows documentation navigation groups in search', async ({ page }) => {
	await page.goto('/');
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();

	await dialog.getByPlaceholder('Search...').fill('discovery');
	const documentation = dialog.getByRole('treeitem', { name: 'Documentation' });
	const commands = dialog.getByRole('treeitem', { name: 'Commands', exact: true });
	const integration = dialog.getByRole('treeitem', { name: 'Integration' });
	const result = dialog.getByRole('treeitem', { name: /^Discovery / });
	await expect(documentation).toBeVisible();
	await expect(commands).toBeVisible();
	await expect(integration).toBeVisible();
	await expect(result).toHaveAttribute('href', '/docs/commands/integration/discovery');
	await expect(result.locator('mark').first()).toHaveText('Discovery');
	await expect(result.locator('.line-clamp-2')).toHaveCSS('-webkit-line-clamp', '2');
	await result.click();
	await expect(page).toHaveURL(/\/docs\/commands\/integration\/discovery$/);
	await expect(dialog).not.toBeVisible();
});

test('searches document body text and shows the matching excerpt', async ({ page }) => {
	let releaseRequest = () => {};
	const requestGate = new Promise<void>((resolve) => (releaseRequest = resolve));
	await page.route('**/doc-search.json', async (route) => {
		await requestGate;
		await route.continue();
	});
	await page.setViewportSize({ width: 320, height: 720 });
	await page.goto('/');
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();

	const result = dialog.getByRole('treeitem', { name: /^Discovery / });
	await expect(result).toContainText('Discover command scripts from configured directories');
	await dialog.getByPlaceholder('Search...').fill('instance');
	await expect(dialog.getByText('Searching documentation…')).toBeVisible();
	releaseRequest();
	const matchingResult = dialog.getByRole('treeitem', { name: /^Discovery / });
	await expect(matchingResult).toHaveAttribute('href', '/docs/commands/integration/discovery');
	await expect(matchingResult.locator('.line-clamp-2 mark')).toHaveText('instance');
	await expect(matchingResult.locator('.line-clamp-2')).toContainText('instance');
	const description = await matchingResult.locator('.line-clamp-2').boundingBox();
	const match = await matchingResult.locator('.line-clamp-2 mark').boundingBox();
	if (!description || !match) throw new Error('Missing search excerpt geometry');
	expect(match.y + match.height).toBeLessThanOrEqual(description.y + description.height);
	await dialog.getByPlaceholder('Search...').fill('instance');
});

test('loads document text on demand and retries failed or invalid responses', async ({ page }) => {
	let requests = 0;
	await page.route('**/doc-search.json', async (route) => {
		requests += 1;
		if (requests === 1) {
			await route.fulfill({ status: 503 });
		} else if (requests === 2) {
			await route.fulfill({ json: ['invalid'] });
		} else if (requests === 3) {
			await route.fulfill({ json: {} });
		} else {
			await route.continue();
		}
	});

	const response = await page.goto('/');
	expect(await response?.text()).not.toContain('instance');
	expect(requests).toBe(0);
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();
	await expect(dialog.getByRole('alert')).toContainText('could not be loaded');
	await dialog.getByPlaceholder('Search...').fill('discovery');
	await expect(dialog.getByRole('treeitem', { name: /^Discovery / })).toBeVisible();
	await dialog.getByRole('button', { name: 'Retry' }).click();
	await expect.poll(() => requests).toBe(2);
	await expect(dialog.getByRole('alert')).toContainText('could not be loaded');
	await dialog.getByRole('button', { name: 'Retry' }).click();
	await expect.poll(() => requests).toBe(3);
	await expect(dialog.getByRole('alert')).toContainText('could not be loaded');
	await dialog.getByRole('button', { name: 'Retry' }).click();
	await expect.poll(() => requests).toBe(4);
	await expect(dialog.getByRole('alert')).toHaveCount(0);
	await dialog.getByPlaceholder('Search...').fill('instance');
	await expect(dialog.getByRole('treeitem', { name: /^Discovery / })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).not.toBeVisible();
	await page.keyboard.press('Control+k');
	await expect(dialog).toBeVisible();
	expect(requests).toBe(4);
});

test('searches configured routes and closes after navigation', async ({ page }) => {
	await page.goto('/docs');
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();

	const result = dialog.getByRole('treeitem', { name: /^Home / });
	await expect(result).toHaveAttribute('href', '/');
	const query = dialog.getByPlaceholder('Search...');
	await query.fill('home');
	await result.click();
	await expect(page).toHaveURL(/\/$/);
	await expect(dialog).not.toBeVisible();

	await page.keyboard.press('Control+k');
	await expect(dialog).toBeVisible();
	await expect(dialog.getByPlaceholder('Search...')).toHaveValue('');
});
