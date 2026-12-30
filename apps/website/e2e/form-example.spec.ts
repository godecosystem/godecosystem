import { expect, test } from 'playwright/test';

test('validates, submits, and resets the live form', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/features/form', { waitUntil: 'networkidle' });
	await expect(page.getByRole('heading', { name: 'Build a better form.' })).toBeVisible();
	const form = page.locator('form').filter({ has: page.getByLabel('Your name') });
	await expect(form.getByLabel('Your name')).toHaveValue('Alex Morgan');
	const state = page.getByRole('region', { name: 'Live form state' });
	await expect(state).toBeVisible();
	const formBounds = await page.getByRole('region', { name: 'Your profile' }).boundingBox();
	const stateBounds = await state.boundingBox();
	expect(formBounds).not.toBeNull();
	expect(stateBounds).not.toBeNull();
	if (!formBounds || !stateBounds) throw new Error('Form or state has no layout bounds.');
	expect(stateBounds.x).toBeGreaterThanOrEqual(formBounds.x + formBounds.width);
	await expect(state).toContainText('Alex Morgan');
	await form.getByLabel('Your name').fill('');
	await expect(state).toContainText('"name": ""');
	await form.getByRole('button', { name: 'Try submitting' }).click();
	await expect(form.getByText('Enter at least 2 characters.')).toBeVisible();
	await expect(form.getByText('Enter at least 10 characters.')).toBeVisible();
	await expect(form.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true');

	await form.getByLabel('Your name').fill('Alex');
	await form.getByLabel('Your message').fill('A thoughtful message');
	await expect(state).toContainText('A thoughtful message');
	await expect(form.getByText('Enter at least 2 characters.')).toHaveCount(0);
	await expect(form.getByText('Enter at least 10 characters.')).toHaveCount(0);
	await form.getByRole('button', { name: 'Try submitting' }).click();
	await expect(form.locator('[data-slot="form-submit-success"]')).toBeVisible();
	await form.getByRole('button', { name: 'Reset' }).click();
	await expect(form.getByLabel('Your name')).toHaveValue('Alex Morgan');
	await expect(form.getByLabel('Your message')).toHaveValue('');
	await expect(page.getByLabel('form setup code', { exact: true })).toContainText(
		'Form.createForm'
	);
	const schemaTabs = page.getByRole('tablist', { name: 'Schema library' });
	await expect(schemaTabs.getByRole('tab', { name: 'Valibot' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.getByLabel('Valibot contact schema code', { exact: true })).toContainText(
		'valibot'
	);
	await expect(page.getByLabel('Valibot contact schema code', { exact: true })).toContainText(
		'v.minLength(10'
	);
	await schemaTabs.getByRole('tab', { name: 'Zod' }).click();
	await expect(schemaTabs.getByRole('tab', { name: 'Zod' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.getByLabel('Zod contact schema code', { exact: true })).toContainText(
		"from 'zod'"
	);
	await expect(page.getByLabel('Zod contact schema code', { exact: true })).toContainText(
		'z.string().min(10'
	);
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.getByRole('button', { name: 'Copy Zod contact schema code' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("from 'zod'");
	await schemaTabs.getByRole('tab', { name: 'Valibot' }).click();
	await expect(page.getByLabel('Valibot contact schema code', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Copy Valibot contact schema code' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("from 'valibot'");
	await schemaTabs.getByRole('tab', { name: 'Valibot' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(schemaTabs.getByRole('tab', { name: 'Zod' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(page.getByLabel('form setup code', { exact: true })).toContainText(
		'contactSchema'
	);
	await expect(page.getByLabel('form setup code', { exact: true })).toContainText('onDynamic');
	await expect(page.getByLabel('form setup code', { exact: true })).toContainText('onSubmit');
	await expect(page.getByLabel('form usage code', { exact: true })).toContainText(
		'<ContactForm {defaultValues} />'
	);
	await expect(page.getByLabel('form markup code', { exact: true })).toContainText(
		'Form.Control'
	);
	await expect(page.getByLabel('form setup code', { exact: true })).toContainText(
		'+page.server.ts'
	);
	const markup = page.getByLabel('form markup code', { exact: true });
	const fieldLine = markup.locator('[data-slot="code-block-line-content"]').filter({
		hasText: '<Form.Field name="name"'
	});
	expect(await fieldLine.textContent()).toMatch(/^\t<Form\.Field/);
	expect(errors).toEqual([]);
});

test('fits the form and code on a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/features/form', { waitUntil: 'networkidle' });
	await expect(page.getByLabel('Your name')).toBeVisible();
	const details = page.locator('details').filter({ hasText: 'View live form state' });
	await expect(details).not.toHaveAttribute('open');
	await details.locator('summary').click();
	await expect(details).toContainText('Alex Morgan');
	await page.getByLabel('Your name').fill('Sam');
	await expect(details).toContainText('Sam');
	await expect(page.getByRole('button', { name: 'Copy complete form code' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
		390
	);
});
