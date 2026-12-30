import { expect, test } from 'playwright/test';

test('searches configured routes and closes after navigation', async ({ page }) => {
	await page.goto('/');
	const dialog = page.getByRole('dialog');
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.keyboard.press('Control+k');
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();

	await expect(dialog.getByRole('link', { name: /Home/i })).toHaveAttribute('href', '/');
	const query = dialog.getByPlaceholder('Search...');
	await query.fill('transitions');
	const result = dialog.getByRole('link', { name: /View transitions/i });
	await expect(result).toHaveAttribute('href', '/features/view');
	await result.click();
	await expect(page).toHaveURL(/\/examples\/view$/);
	await expect(dialog).not.toBeVisible();

	await page.keyboard.press('Control+k');
	await expect(dialog).toBeVisible();
	await expect(dialog.getByPlaceholder('Search...')).toHaveValue('');
});
