import { expect, test } from 'playwright/test';

const basePath = process.env.SITE_BASE_PATH ?? '';

test('aligns file and folder icons with configurable sizing in both directions', async ({ page }) => {
	await page.goto(`${basePath}/docs/router`);
	const tree = page.getByRole('tree', { name: 'File tree' });
	const routes = tree.getByRole('treeitem', { name: 'routes', exact: true });
	const routeContent = routes.locator('..').locator(':scope > [data-slot="tree-group-content"]');
	const folder = tree.getByRole('treeitem', { name: '(menu)', exact: true });
	await expect(tree.getByRole('treeitem', { name: 'addons', exact: true })).toBeDisabled();
	await expect(tree.getByRole('treeitem', { name: 'lib', exact: true })).toBeDisabled();
	const file = routeContent
		.locator(':scope > [data-slot="tree-item"] > [data-slot="tree-button"]')
		.filter({ hasText: '+layout.tscn' });
	await expect(folder).toBeVisible();
	await expect(file).toBeVisible();
	await expect(folder).toHaveAttribute('aria-expanded', 'true');
	const menuContent = folder.locator('..').locator(':scope > [data-slot="tree-group-content"]');
	const nestedFolder = menuContent.getByRole('treeitem', { name: 'settings', exact: true });
	await nestedFolder.click();
	const settingsContent = nestedFolder.locator('..').locator(':scope > [data-slot="tree-group-content"]');
	const nestedFile = settingsContent
		.locator(':scope > [data-slot="tree-item"] > [data-slot="tree-button"]')
		.filter({ hasText: '+page.tscn' });
	await expect(nestedFolder).toBeVisible();
	await expect(nestedFile).toBeVisible();

	for (const direction of ['ltr', 'rtl']) {
		await tree.evaluate((element, value) => element.setAttribute('dir', value), direction);
		for (const size of [16, 24]) {
			await tree.evaluate((element, value) => {
				if (value === 16) element.style.removeProperty('--tree-icon-size');
				else element.style.setProperty('--tree-icon-size', `${value}px`);
			}, size);
			const folderIcon = await folder.locator('svg').nth(1).boundingBox();
			const fileIcon = await file.locator('svg').boundingBox();
			if (!folderIcon || !fileIcon) throw new Error('Expected visible tree icons.');
			expect(folderIcon.width).toBeCloseTo(size, 1);
			expect(fileIcon.width).toBeCloseTo(size, 1);
			expect(folderIcon.x).toBeCloseTo(fileIcon.x, 1);
			const nestedFolderIcon = await nestedFolder.locator('svg').nth(1).boundingBox();
			const nestedFileIcon = await nestedFile.locator('svg').boundingBox();
			if (!nestedFolderIcon || !nestedFileIcon) throw new Error('Expected nested tree icons.');
			expect(nestedFolderIcon.x).toBeCloseTo(nestedFileIcon.x, 1);
			const chevron = await routes.locator('svg').first().boundingBox();
			const border = await routeContent.locator(':scope > [data-slot="tree-border"]').boundingBox();
			if (!chevron || !border) throw new Error('Expected a tree guide and chevron.');
			expect(border.x).toBeCloseTo(chevron.x + chevron.width / 2, 1);
		}
	}

	await tree.evaluate((element) => element.style.setProperty('--tree-leaf-offset', '0px'));
	const folderPadding = await folder.evaluate((element) => getComputedStyle(element).paddingInlineStart);
	const filePadding = await file.evaluate((element) => getComputedStyle(element).paddingInlineStart);
	expect(filePadding).toBe(folderPadding);
});
