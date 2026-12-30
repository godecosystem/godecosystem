import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('scrolls a menu and opens a submenu with the keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 600 });
	await page.goto(`${basePath}/features/components/dropdown-menu`);
	const trigger = page.getByRole('region', { name: 'Component example' }).getByRole('button', {
		name: 'Open menu'
	});
	const menu = page.locator('[data-slot="dropdown-menu-content"]');
	const footer = menu.locator('[data-slot="dropdown-menu-footer"]');
	await expect(async () => {
		if (!(await menu.isVisible())) await trigger.click();
		await expect(menu).toBeVisible({ timeout: 500 });
	}).toPass();
	const dimensions = await menu.evaluate((element) => {
		const maxHeight = Number.parseFloat(getComputedStyle(element).maxHeight);
		element.style.maxHeight = '72px';
		return {
			maxHeight,
			clientHeight: element.clientHeight,
			scrollHeight: element.scrollHeight
		};
	});
	expect(dimensions.maxHeight).toBeGreaterThan(0);
	expect(dimensions.maxHeight).toBeLessThanOrEqual(600);
	expect(dimensions.scrollHeight).toBeGreaterThan(dimensions.clientHeight);

	await menu.hover();
	await page.mouse.wheel(0, 300);
	await expect.poll(() => menu.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	await expect(footer.getByRole('menuitem', { name: 'Sign out' })).toBeVisible();

	const subTrigger = menu.getByRole('menuitem', { name: 'More actions' });
	await subTrigger.focus();
	await page.keyboard.press('ArrowRight');
	const submenu = page.locator('[data-slot="dropdown-menu-sub-content"]');
	await expect(submenu.getByRole('menuitem', { name: 'Duplicate' })).toBeVisible();
	const submenuMaxHeight = await submenu.evaluate((element) =>
		Number.parseFloat(getComputedStyle(element).maxHeight)
	);
	expect(submenuMaxHeight).toBeGreaterThan(0);
	expect(submenuMaxHeight).toBeLessThanOrEqual(600);
	await page.keyboard.press('Escape');
	await expect(submenu).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
});
