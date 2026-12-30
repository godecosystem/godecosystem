import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('clips slider progress from the correct edge in both orientations and directions', async ({
	page
}) => {
	await page.goto(`${basePath}/features/components/slider`);
	const slider = page.getByRole('slider', { name: 'Volume' });
	const range = slider.locator('[data-slot="slider-range"]');
	const progress = slider.locator('[data-slot="slider-progress"]');

	for (const orientation of ['horizontal', 'vertical']) {
		for (const direction of ['ltr', 'rtl']) {
			await slider.evaluate(
				(element, { orientation, direction }) => {
					element.dataset.orientation = orientation;
					element.dir = direction;
					element.style.height = orientation === 'vertical' ? '200px' : '';
				},
				{ orientation, direction }
			);
			for (const percentage of [0, 35, 100]) {
				await slider.evaluate(
					(element, percentage) =>
						element.style.setProperty('--slider-percentage', `${percentage}%`),
					percentage
				);
				const track = await range.boundingBox();
				const fill = await progress.boundingBox();
				if (!track || !fill) throw new Error('Slider track or progress is not visible');
				if (orientation === 'vertical') {
					expect(fill.height).toBeCloseTo(track.height, 1);
					expect(fill.y - track.y).toBeCloseTo(track.height * (1 - percentage / 100), 1);
				} else {
					expect(fill.width).toBeCloseTo(track.width, 1);
					expect(fill.x - track.x).toBeCloseTo(
						track.width * (1 - percentage / 100) * (direction === 'rtl' ? 1 : -1),
						1
					);
				}
			}
		}
	}
});

test('updates the button preview and displays highlighted source', async ({ page }) => {
	await page.goto(`${basePath}/features/components/button`);
	const example = page.getByRole('region', { name: 'Component example' });
	const button = example.getByRole('button', { name: 'Save' });

	await expect(async () => {
		if (!(await page.getByRole('option', { name: 'destructive', exact: true }).isVisible()))
			await example.getByRole('combobox', { name: 'Variant' }).click();
		await expect(page.getByRole('option', { name: 'destructive', exact: true })).toBeVisible({
			timeout: 500
		});
	}).toPass();
	await page.getByRole('option', { name: 'destructive', exact: true }).click();
	await expect(button).toHaveClass(/bg-destructive/);

	await example.getByRole('combobox', { name: 'Size' }).click();
	await page.getByRole('option', { name: 'lg', exact: true }).click();
	await expect(button).toHaveClass(/h-11/);

	await example.getByRole('button', { name: 'View source' }).click();
	await expect(example.locator('.markdown-code-token').first()).toBeVisible();
	await expect(example.locator('code')).toContainText("from '@repo/ui/button'");

	await expect(page.getByRole('region', { name: 'Component example' })).toHaveCount(1);
});

test('spaces form examples and keeps labels interactive on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(`${basePath}/features/components/checkbox`);
	const example = page.getByRole('region', { name: 'Component example' });
	const checkbox = example.getByRole('checkbox', { name: 'Accept the terms' });
	const label = example.getByText('Accept the terms', { exact: true });
	const checkboxBounds = await checkbox.boundingBox();
	const labelBounds = await label.boundingBox();
	expect(checkboxBounds).not.toBeNull();
	expect(labelBounds).not.toBeNull();
	if (!checkboxBounds || !labelBounds) throw new Error('Checkbox or label is not visible');
	expect(labelBounds.x - (checkboxBounds.x + checkboxBounds.width)).toBeGreaterThanOrEqual(8);
	await expect(async () => {
		if (!(await checkbox.isChecked())) await label.click();
		await expect(checkbox).toBeChecked({ timeout: 500 });
	}).toPass();

	for (const [slug, name] of [
		['label', 'Name'],
		['textarea', 'Summary']
	]) {
		await page.goto(`${basePath}/features/components/${slug}`);
		const preview = page.getByRole('region', { name: 'Component example' });
		const control = preview.getByRole('textbox', { name });
		const text = preview.getByText(name, { exact: true });
		const controlBounds = await control.boundingBox();
		const textBounds = await text.boundingBox();
		if (!controlBounds || !textBounds) throw new Error(`${slug} example is not visible`);
		expect(controlBounds.y - (textBounds.y + textBounds.height)).toBeGreaterThanOrEqual(8);
	}
});

test('uses data in the steps source while usage shows the composition', async ({ page }) => {
	await page.goto(`${basePath}/features/components/steps`);
	const example = page.getByRole('region', { name: 'Component example' });
	await expect(example.getByText('Install the dependencies.', { exact: true })).toBeVisible();
	await expect(example.getByText('Start the application.', { exact: true })).toBeVisible();
	await expect(async () => {
		if (!(await example.locator('.markdown-code-token').first().isVisible()))
			await example.getByRole('button', { name: 'View source' }).click();
		await expect(example.locator('.markdown-code-token').first()).toBeVisible({ timeout: 500 });
	}).toPass();
	await expect(example.locator('code')).toContainText('const steps = [');
	await expect(example.locator('code')).toContainText('{#each steps as step');
	const article = page.locator('article');
	await expect(article.locator('pre').last()).toContainText('<Steps.Item>');
});

test('keeps the carousel usable without component class overrides', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(`${basePath}/features/components/carousel`);
	const example = page.getByRole('region', { name: 'Component example' });
	const viewport = example.locator('[data-slot="carousel-viewport"]');
	const bounds = await viewport.boundingBox();
	if (!bounds) throw new Error('Carousel is not visible');
	expect(bounds.width).toBeGreaterThan(150);
	await expect(async () => {
		await example.getByRole('button', { name: 'Next slide' }).click();
		await expect(example.getByRole('button', { name: 'Previous slide' })).toBeEnabled({
			timeout: 500
		});
	}).toPass();
});

test('opens the Tree example and navigates its folders', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tree`);
	const example = page.getByRole('region', { name: 'Component example' });
	const folder = example.getByRole('treeitem', { name: 'src', exact: true });
	await expect(folder).toHaveAttribute('aria-expanded', 'true');
	await expect(example.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	await expect(example.getByRole('treeitem', { name: 'logo.svg' })).toBeVisible();
	await expect(async () => {
		if ((await folder.getAttribute('aria-expanded')) === 'true') await folder.click();
		await expect(folder).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass();
	await folder.click();
	await example.getByRole('treeitem', { name: 'button.svelte' }).click();
	await expect(example.getByText('Opened button.svelte')).toBeVisible();
});

test('shows only icons when the Sidebar example is collapsed', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(`${basePath}/features/components/sidebar`);
	const example = page.getByRole('region', { name: 'Component example' });
	const sidebar = example.locator('[data-slot="sidebar"]');
	const trigger = example.getByRole('button', { name: 'Close Sidebar' });
	await expect(trigger).toBeVisible();
	await expect(async () => {
		if ((await sidebar.getAttribute('data-open')) === 'true') await trigger.click();
		await expect(sidebar).toHaveAttribute('data-open', 'false', { timeout: 500 });
	}).toPass();
	const home = example.getByRole('button', { name: 'Home', exact: true });
	await expect(home.locator('svg')).toBeVisible();
	expect(
		await home.locator('span').evaluate((element) => getComputedStyle(element).position)
	).toBe('absolute');
	await example.getByRole('button', { name: 'Open Sidebar' }).click();
	await expect(sidebar).toHaveAttribute('data-open', 'true');
});

test('uses buttons to open the collapsible, menu, and popover examples', async ({ page }) => {
	for (const [slug, button, content] of [
		['collapsible', 'Show details', 'Everything you need to get started with your project.'],
		['dropdown-menu', 'Open menu', 'Edit profile'],
		['popover', 'Open details', 'Contextual information.']
	]) {
		await page.goto(`${basePath}/features/components/${slug}`);
		const trigger = page
			.getByRole('region', { name: 'Component example' })
			.getByRole('button', {
				name: button
			});
		await expect(async () => {
			if (!(await page.getByText(content, { exact: true }).isVisible()))
				await trigger.click();
			await expect(page.getByText(content, { exact: true })).toBeVisible({ timeout: 500 });
		}).toPass();
	}
});

test('renders updated examples within a mobile preview', async ({ page }) => {
	for (const slug of [
		'badge',
		'calendar',
		'color-picker',
		'data-table',
		'dropdown-menu',
		'form',
		'input',
		'navigation-menu',
		'progress-bar',
		'separator',
		'slider',
		'table-of-contents',
		'view'
	]) {
		const previewPage = await page.context().newPage();
		try {
			await previewPage.setViewportSize({ width: 320, height: 800 });
			const response = await previewPage.goto(`${basePath}/features/components/${slug}`);
			expect(response?.status(), slug).toBe(200);
			const preview = previewPage.locator('article [data-slot="example-preview"]');
			await expect(preview, slug).toBeVisible();
			expect(
				await preview.evaluate((element) => element.scrollWidth <= element.clientWidth),
				slug
			).toBe(true);
		} finally {
			await previewPage.close();
		}
	}
});

test('updates a multipart tabs example', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tabs`);
	const example = page.getByRole('region', { name: 'Component example' });
	await expect(example.locator('[data-slot="tabs-list-indicator"]')).toHaveCount(1);
	await expect(async () => {
		if (await example.locator('[data-slot="tabs-list-indicator"]').count())
			await example.getByRole('switch', { name: 'Show indicator' }).click();
		await expect(example.locator('[data-slot="tabs-list-indicator"]')).toHaveCount(0, {
			timeout: 500
		});
	}).toPass();

	await example.getByRole('combobox', { name: 'Activation' }).click();
	await page.getByRole('option', { name: 'Automatic' }).click();
	await example.getByRole('tab', { name: 'Blocks' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(example.getByRole('tab', { name: 'Properties' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
});
