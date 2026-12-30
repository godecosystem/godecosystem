import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('reopens a tree group to the full height of its open descendants', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tree`);
	const tree = page.getByRole('tree', { name: 'Project files' });
	const source = tree.getByRole('treeitem', { name: 'src', exact: true });
	const content = tree.locator('[data-slot="tree-group-content"]').first();

	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	const components = tree.getByRole('treeitem', { name: 'components', exact: true });
	await expect(async () => {
		if ((await components.getAttribute('aria-expanded')) !== 'false') await components.click();
		await expect(components).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await components.click();
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	await page.waitForTimeout(350);
	const fullHeight = await content.evaluate((element) => element.getBoundingClientRect().height);

	await expect(async () => {
		if ((await source.getAttribute('aria-expanded')) !== 'false') await source.click();
		await expect(source).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await expect(content).toBeHidden();

	const samples = await content.evaluate(async (element) => {
		const trigger = element.parentElement?.querySelector('[data-slot="tree-group-trigger"]');
		if (!(trigger instanceof HTMLElement)) throw new Error('Expected the group trigger.');
		trigger.click();
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		const animation = element.getAnimations()[0];
		if (!animation) return null;

		async function heightAt(time: number) {
			while (typeof animation.currentTime === 'number' && animation.currentTime < time) {
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			}
			return element.getBoundingClientRect().height;
		}

		const during = await heightAt(100);
		const nestedAnimations = element
			.querySelector('#components-content')
			?.getAnimations().length;
		return { during, nestedAnimations, nearEnd: await heightAt(250) };
	});

	if (!samples) throw new Error('Expected the reopened group to animate.');
	expect(samples.during).toBeGreaterThan(fullHeight * 0.1);
	expect(samples.during).toBeLessThan(fullHeight * 0.8);
	expect(samples.nestedAnimations).toBe(0);
	expect(samples.nearEnd).toBeGreaterThan(fullHeight * 0.9);
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();

	await source.click();
	await expect(source).toHaveAttribute('aria-expanded', 'false');
	await source.click();
	await expect(source).toHaveAttribute('aria-expanded', 'true');
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	await expect(content).not.toHaveAttribute('hidden');
});

test('respects reduced motion for tree groups', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(`${basePath}/features/components/tree`);
	const tree = page.getByRole('tree', { name: 'Project files' });
	const source = tree.getByRole('treeitem', { name: 'src', exact: true });
	const content = tree.locator('#src-content');

	await expect(async () => {
		if ((await source.getAttribute('aria-expanded')) !== 'false') await source.click();
		await expect(source).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await source.click();
	await expect(source).toHaveAttribute('aria-expanded', 'true');
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	expect(await content.evaluate((element) => element.getAnimations().length)).toBe(0);

	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await source.click();
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(content).toBeHidden();
	expect(await content.evaluate((element) => element.getAnimations().length)).toBe(0);
});

test('adapts when a nested group opens during its ancestor animation', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tree`);
	const tree = page.getByRole('tree', { name: 'Project files' });
	const source = tree.getByRole('treeitem', { name: 'src', exact: true });
	const components = tree.getByRole('treeitem', { name: 'components', exact: true });
	const content = tree.locator('#src-content');
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
	const fullHeight = await content.evaluate((element) => element.getBoundingClientRect().height);

	await expect(async () => {
		if ((await components.getAttribute('aria-expanded')) !== 'false') await components.click();
		await expect(components).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeHidden();
	await source.click();
	await expect(content).toBeHidden();

	const heightNearEnd = await content.evaluate(async (element) => {
		const parent = element.parentElement?.querySelector('[data-slot="tree-group-trigger"]');
		const nested = element.querySelector('#components-label');
		if (!(parent instanceof HTMLElement) || !(nested instanceof HTMLElement)) {
			throw new Error('Expected both group triggers.');
		}
		parent.click();
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		nested.click();
		const animation = element.getAnimations()[0];
		if (!animation) throw new Error('Expected the ancestor to animate.');
		while (typeof animation.currentTime === 'number' && animation.currentTime < 260) {
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		}
		return element.getBoundingClientRect().height;
	});

	expect(heightNearEnd).toBeGreaterThan(fullHeight * 0.9);
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();
});

test('adapts when a nested group closes during its ancestor animation', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tree`);
	const tree = page.getByRole('tree', { name: 'Project files' });
	const source = tree.getByRole('treeitem', { name: 'src', exact: true });
	const content = tree.locator('#src-content');
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();

	await expect(async () => {
		if ((await source.getAttribute('aria-expanded')) !== 'false') await source.click();
		await expect(source).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await expect(content).toBeHidden();

	const heights = await content.evaluate(async (element) => {
		const parent = element.parentElement?.querySelector('[data-slot="tree-group-trigger"]');
		const nested = element.querySelector('#components-label');
		if (!(parent instanceof HTMLElement) || !(nested instanceof HTMLElement)) {
			throw new Error('Expected both group triggers.');
		}
		parent.click();
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		nested.click();
		const animation = element.getAnimations()[0];
		if (!animation) throw new Error('Expected the ancestor to animate.');
		while (typeof animation.currentTime === 'number' && animation.currentTime < 260) {
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		}
		const nearEnd = element.getBoundingClientRect().height;
		await new Promise<void>((resolve) => setTimeout(resolve, 100));
		return { nearEnd, final: element.getBoundingClientRect().height };
	});

	expect(Math.abs(heights.nearEnd - heights.final)).toBeLessThan(8);
});

for (const boxSizing of ['border-box', 'content-box'] as const) {
	test(`adapts when content grows with ${boxSizing}`, async ({ page }) => {
		await page.goto(`${basePath}/features/components/tree`);
		const tree = page.getByRole('tree', { name: 'Project files' });
		const source = tree.getByRole('treeitem', { name: 'src', exact: true });
		const content = tree.locator('#src-content');
		await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();

		await expect(async () => {
			if ((await source.getAttribute('aria-expanded')) !== 'false') await source.click();
			await expect(source).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
		}).toPass({ timeout: 15_000 });
		await expect(content).toBeHidden();

		const heights = await content.evaluate(async (element, sizing) => {
			const trigger = element.parentElement?.querySelector(
				'[data-slot="tree-group-trigger"]'
			);
			const row = element.querySelector('[data-slot="tree-button"]');
			if (!(trigger instanceof HTMLElement) || !(row instanceof HTMLElement)) {
				throw new Error('Expected the group trigger and a file row.');
			}
			const style = document.createElement('style');
			style.textContent = `#src-content { border: 6px solid transparent; padding-block: 4px; box-sizing: ${sizing}; }`;
			document.head.append(style);
			trigger.click();
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			row.style.height = '96px';
			const animation = element.getAnimations()[0];
			if (!animation) throw new Error('Expected the group to animate.');
			while (typeof animation.currentTime === 'number' && animation.currentTime < 260) {
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			}
			const nearEnd = element.getBoundingClientRect().height;
			await new Promise<void>((resolve) => setTimeout(resolve, 100));
			return {
				nearEnd,
				final: element.getBoundingClientRect().height,
				target: Number.parseFloat(
					getComputedStyle(element).getPropertyValue('--tree-group-content-height')
				),
				computedHeight: Number.parseFloat(getComputedStyle(element).height)
			};
		}, boxSizing);

		expect(heights.final).toBeGreaterThan(180);
		expect(Math.abs(heights.target - heights.computedHeight)).toBeLessThan(2);
		expect(Math.abs(heights.nearEnd - heights.final)).toBeLessThan(8);
	});
}

test('reverses an interrupted group animation without a height jump', async ({ page }) => {
	await page.goto(`${basePath}/features/components/tree`);
	const tree = page.getByRole('tree', { name: 'Project files' });
	const source = tree.getByRole('treeitem', { name: 'src', exact: true });
	const content = tree.locator('#src-content');
	await expect(tree.getByRole('treeitem', { name: 'button.svelte' })).toBeVisible();

	await expect(async () => {
		if ((await source.getAttribute('aria-expanded')) !== 'false') await source.click();
		await expect(source).toHaveAttribute('aria-expanded', 'false', { timeout: 500 });
	}).toPass({ timeout: 15_000 });
	await expect(content).toBeHidden();

	const heights = await content.evaluate(async (element) => {
		const trigger = element.parentElement?.querySelector('[data-slot="tree-group-trigger"]');
		if (!(trigger instanceof HTMLElement)) throw new Error('Expected the group trigger.');

		async function waitForAnimation(time: number) {
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			const animation = element.getAnimations()[0];
			if (!animation) throw new Error('Expected the group to animate.');
			while (typeof animation.currentTime === 'number' && animation.currentTime < time) {
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			}
		}

		trigger.click();
		await waitForAnimation(120);
		const beforeClose = element.getBoundingClientRect().height;
		trigger.click();
		await waitForAnimation(20);
		const afterClose = element.getBoundingClientRect().height;
		await waitForAnimation(100);
		const beforeOpen = element.getBoundingClientRect().height;
		trigger.click();
		await waitForAnimation(20);
		const afterOpen = element.getBoundingClientRect().height;
		return { beforeClose, afterClose, beforeOpen, afterOpen };
	});

	expect(Math.abs(heights.afterClose - heights.beforeClose)).toBeLessThan(15);
	expect(Math.abs(heights.afterOpen - heights.beforeOpen)).toBeLessThan(15);
});
