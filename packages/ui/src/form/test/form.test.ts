import { revalidateLogic } from '@tanstack/svelte-form';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import CustomItems from './form-custom-items.test-fixture.svelte';
import FormExample from './form.test-fixture.svelte';

describe('Form', () => {
	it.each([
		{ showOne: undefined, count: 2 },
		{ showOne: true, count: 1 }
	])('renders $count field errors with showOne=$showOne', async ({ showOne, count }) => {
		const { container } = render(FormExample, { showOne });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.input(input, { target: { value: 'A' } });
		await fireEvent.blur(input);
		const errors = await screen.findByTestId('field-errors');
		expect(errors.tagName).toBe('UL');
		expect(errors.querySelectorAll('[data-slot="form-field-error"]')).toHaveLength(count);
		expect(errors.querySelector('[data-slot="form-field-error"]')?.tagName).toBe('LI');
		expect(errors.classList.contains('fixture-errors')).toBe(true);
		expect(errors.getAttribute('data-slot')).toBe('form-field-errors');
		expect(container.querySelector('[data-slot="form-label"]')).not.toBeNull();
		expect(container.querySelector('[data-slot="form-control"]')).toBe(input);
		expect(container.querySelector('[data-slot="form-description"]')).not.toBeNull();
		expect(screen.getByRole('button', { name: 'Save' }).getAttribute('data-slot')).toBe(
			'form-submit-button'
		);
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(errors.id);
		await fireEvent.input(input, { target: { value: 'AA' } });
		await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
		expect(screen.getByText('Enter a different name.')).toBeTruthy();
	});

	it('renders custom error items and honors showOne while errors change', async () => {
		render(CustomItems, { showOne: true });
		const input = screen.getByRole('textbox', { name: 'Password' });
		await fireEvent.input(input, { target: { value: 'A' } });
		await fireEvent.blur(input);
		const errors = await screen.findByTestId('custom-errors');
		expect(errors.tagName).toBe('UL');
		expect(errors.querySelectorAll('li')).toHaveLength(1);
		expect(screen.getByTestId('custom-error').textContent).toBe(
			'Error: At least five characters'
		);
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(errors.id);

		await fireEvent.input(input, { target: { value: 'abcde' } });
		await waitFor(() =>
			expect(screen.getByTestId('custom-error').textContent).toBe('Error: Contains a number')
		);
		await fireEvent.input(input, { target: { value: 'abcde1' } });
		await waitFor(() => expect(screen.queryByTestId('custom-errors')).toBeNull());
	});

	it('renders a custom snippet for every error by default', async () => {
		render(CustomItems);
		const input = screen.getByRole('textbox', { name: 'Password' });
		await fireEvent.input(input, { target: { value: 'A' } });
		await fireEvent.blur(input);
		expect(
			(await screen.findAllByTestId('custom-error')).map((item) => item.textContent)
		).toEqual(['Error: At least five characters', 'Error: Contains a number']);
	});

	it('passes each checklist item and its error state to a custom snippet', async () => {
		render(CustomItems);
		const input = screen.getByRole('textbox', { name: 'Password' });
		const checklist = screen.getByTestId('custom-checklist');
		const items = screen.getAllByTestId('custom-check');
		expect(items.map((item) => item.textContent)).toEqual([
			'At least five characters',
			'Contains a number'
		]);
		expect(items.map((item) => item.getAttribute('data-error'))).toEqual(['true', 'true']);
		expect(checklist.querySelector('[data-slot="form-field-checklist-icon"]')).toBeNull();
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(checklist.id);

		await fireEvent.input(input, { target: { value: 'abcde' } });
		await waitFor(() => expect(items[0]?.getAttribute('data-error')).toBe('false'));
		expect(items[1]?.getAttribute('data-error')).toBe('true');
		expect(items[0]?.parentElement?.textContent).toContain('Met:');
		expect(items[1]?.parentElement?.textContent).toContain('Not met:');
		await fireEvent.input(input, { target: { value: 'abcde1' } });
		await waitFor(() => expect(items[1]?.getAttribute('data-error')).toBe('false'));
	});

	it('shows all checklist results and updates them without triggering validation', async () => {
		const onValidate = vi.fn();
		render(FormExample, { checklist: true, onValidate });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		const checklist = screen.getByTestId('checklist');
		const items = checklist.querySelectorAll('[data-slot="form-field-checklist-item"]');
		expect(checklist.getAttribute('data-slot')).toBe('form-field-checklist');
		expect(checklist.classList.contains('fixture-checklist')).toBe(true);
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(checklist.id);
		expect(items).toHaveLength(2);
		expect(checklist.querySelectorAll('[data-slot="form-field-checklist-icon"]')).toHaveLength(
			2
		);
		expect(items[0]?.getAttribute('data-state')).toBe('failed');
		expect(items[0]?.textContent).toContain('Not met:');
		onValidate.mockClear();

		await fireEvent.input(input, { target: { value: 'Ada' } });
		await waitFor(() => expect(items[0]?.getAttribute('data-state')).toBe('passed'));
		expect(items[1]?.getAttribute('data-state')).toBe('passed');
		expect(items[0]?.textContent).toContain('Met:');
		expect(onValidate).not.toHaveBeenCalled();
		expect(input.hasAttribute('aria-invalid')).toBe(false);
		await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
		await waitFor(() => expect(items[0]?.getAttribute('data-state')).toBe('failed'));
	});

	it('shows an onFocus checklist only while its control is focused', async () => {
		render(FormExample, { checklist: true, checklistVisibility: 'onFocus' });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		expect(screen.queryByTestId('checklist')).toBeNull();
		await fireEvent.focus(input);
		const checklist = screen.getByTestId('checklist');
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(checklist.id);
		await fireEvent.blur(input);
		expect(screen.queryByTestId('checklist')).toBeNull();
		expect(input.getAttribute('aria-describedby')?.split(' ')).not.toContain(checklist.id);
	});

	it('hides an onFocus checklist if its focused control is removed', async () => {
		render(FormExample, {
			checklist: true,
			checklistVisibility: 'onFocus',
			allowHideControl: true
		});
		await fireEvent.focus(screen.getByRole('textbox', { name: 'Display name' }));
		expect(screen.getByTestId('checklist')).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'Hide control' }));
		expect(screen.queryByTestId('checklist')).toBeNull();
	});

	it('shows an onError checklist only while the field has a visible error', async () => {
		render(FormExample, { checklist: true, checklistVisibility: 'onError' });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.blur(input);
		expect(screen.queryByTestId('checklist')).toBeNull();
		await fireEvent.input(input, { target: { value: 'A' } });
		expect(screen.queryByTestId('checklist')).toBeNull();
		await fireEvent.blur(input);
		const checklist = await screen.findByTestId('checklist');
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(checklist.id);
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await waitFor(() => expect(screen.queryByTestId('checklist')).toBeNull());
		expect(input.getAttribute('aria-describedby')?.split(' ')).not.toContain(checklist.id);
	});

	it('shows an onError checklist after an empty submission', async () => {
		render(FormExample, { checklist: true, checklistVisibility: 'onError' });
		expect(screen.queryByTestId('checklist')).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		expect(await screen.findByTestId('checklist')).toBeTruthy();
	});

	it('waits for a non-empty blur before validating, then validates changes', async () => {
		const onValidate = vi.fn();
		render(FormExample, { onValidate });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		onValidate.mockClear();

		await fireEvent.focus(input);
		await fireEvent.blur(input);
		expect(onValidate).not.toHaveBeenCalled();
		await fireEvent.input(input, { target: { value: 'A' } });
		expect(onValidate).not.toHaveBeenCalled();
		expect(screen.queryByText('Enter at least 2 characters.')).toBeNull();

		await fireEvent.blur(input);
		expect(onValidate).toHaveBeenCalled();
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
		onValidate.mockClear();
		await fireEvent.input(input, { target: { value: 'Ada' } });
		expect(onValidate).toHaveBeenCalled();
		await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
		onValidate.mockClear();
		await fireEvent.blur(input);
		expect(onValidate).not.toHaveBeenCalled();
	});

	it('validates every field on submit and revalidates on change', async () => {
		render(FormExample, { twoFields: true });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.input(screen.getByRole('textbox', { name: 'Nickname' }), {
			target: { value: 'B' }
		});
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
		expect(await screen.findByText('Enter at least 2 nickname characters.')).toBeTruthy();
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
	});

	it('uses the same activation behavior for async validators', async () => {
		const onValidate = vi.fn();
		render(FormExample, { asyncValidation: true, onValidate });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.blur(input);
		await fireEvent.input(input, { target: { value: 'A' } });
		expect(onValidate).not.toHaveBeenCalled();
		await fireEvent.blur(input);
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
	});

	it('runs async validation on submit and revalidates changes', async () => {
		render(FormExample, { asyncValidation: true });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
	});

	it('activates fields independently and resets their validation state', async () => {
		const onValidate = vi.fn();
		render(FormExample, { twoFields: true, onValidate });
		const name = screen.getByRole('textbox', { name: 'Display name' });
		const nickname = screen.getByRole('textbox', { name: 'Nickname' });
		await fireEvent.input(name, { target: { value: 'A' } });
		await fireEvent.blur(name);
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
		onValidate.mockClear();
		await fireEvent.blur(nickname);
		await fireEvent.input(nickname, { target: { value: 'B' } });
		expect(onValidate).not.toHaveBeenCalled();
		expect(screen.queryByText('Enter at least 2 nickname characters.')).toBeNull();
		await fireEvent.blur(nickname);
		expect(await screen.findByText('Enter at least 2 nickname characters.')).toBeTruthy();

		await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
		onValidate.mockClear();
		await fireEvent.blur(name);
		await fireEvent.input(name, { target: { value: 'A' } });
		expect(onValidate).not.toHaveBeenCalled();
		expect(screen.queryByText('Enter at least 2 characters.')).toBeNull();
	});

	it('allows the validation logic to be overridden', async () => {
		const onValidate = vi.fn();
		render(FormExample, { onValidate, validationLogic: revalidateLogic({ mode: 'change' }) });
		onValidate.mockClear();
		await fireEvent.input(screen.getByRole('textbox', { name: 'Display name' }), {
			target: { value: 'A' }
		});
		expect(onValidate).toHaveBeenCalled();
		expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
	});

	it('updates debug values, field metadata and errors', async () => {
		const { container } = render(FormExample, { debug: true });
		const debug = container.querySelector('[data-slot="form-debug"]');
		expect(debug).not.toBeNull();
		const read = () => JSON.parse(debug?.textContent ?? '');
		expect(read().values.name).toBe('');
		await fireEvent.input(screen.getByRole('textbox', { name: 'Display name' }), {
			target: { value: 'A' }
		});
		await waitFor(() => expect(read().values.name).toBe('A'));
		expect(read().fields.name.isDirty).toBe(true);
		await fireEvent.blur(screen.getByRole('textbox', { name: 'Display name' }));
		await waitFor(() => expect(read().fields.name.errors).toHaveLength(2));
		await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
		await waitFor(() => expect(read().values.name).toBe(''));
		expect(read().fields.name.isDirty).toBe(false);
	});

	it('connects the label, description, and validation errors to the field', async () => {
		const onSubmit = vi.fn();
		render(FormExample, { onSubmit });

		const input = screen.getByRole('textbox', { name: 'Display name' });
		const description = screen.getByText('The name shown on your resume.');
		expect(input.getAttribute('aria-describedby')).toBe(description.id);
		expect(input.hasAttribute('aria-invalid')).toBe(false);

		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		const error = await screen.findByText('Enter at least 2 characters.');
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(input.getAttribute('aria-describedby')?.split(' ')).toEqual([
			description.id,
			error.parentElement?.id
		]);
		expect(onSubmit).not.toHaveBeenCalled();

		await fireEvent.input(input, { target: { value: 'Ada' } });
		await fireEvent.blur(input);
		await waitFor(() => expect(input.hasAttribute('aria-invalid')).toBe(false));
		expect(input.getAttribute('aria-describedby')).toBe(description.id);
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada' }));
	});

	it('disables the submit button while an async submission is pending', async () => {
		let resolveSubmission: (() => void) | undefined;
		const onSubmit = vi.fn(() => new Promise<void>((resolve) => (resolveSubmission = resolve)));
		render(FormExample, { onSubmit, size: 'sm', variant: 'outline' });
		await fireEvent.input(screen.getByRole('textbox', { name: 'Display name' }), {
			target: { value: 'Ada' }
		});
		const button = screen.getByRole('button', { name: 'Save' });
		expect(button.classList.contains('h-7')).toBe(true);
		expect(button.classList.contains('border')).toBe(true);
		expect(button.querySelector('[data-slot="form-submit-spinner"]')).toBeNull();
		await fireEvent.click(button);
		await waitFor(() => expect(onSubmit).toHaveBeenCalled());
		expect(button).toHaveProperty('disabled', true);
		expect(button.getAttribute('aria-busy')).toBe('true');
		expect(button.querySelector('[data-slot="form-submit-spinner"]')).not.toBeNull();
		resolveSubmission?.();
		await waitFor(() => expect(button).toHaveProperty('disabled', false));
		expect(button.hasAttribute('aria-busy')).toBe(false);
		expect(button.querySelector('[data-slot="form-submit-spinner"]')).toBeNull();
	});

	it('generates distinct field IDs across forms and respects disabled controls', () => {
		render(FormExample);
		render(FormExample, { disabled: true });
		const [first, second] = screen.getAllByRole('textbox', { name: 'Display name' });
		expect(first?.id).not.toBe(second?.id);
		expect(second).toHaveProperty('disabled', true);
		expect(screen.getAllByRole('button', { name: 'Save' })[1]).toHaveProperty('disabled', true);
	});

	it('forwards field IDs and wrapper classes', () => {
		const { container } = render(FormExample, { fieldId: 'display-name' });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		expect(input.id).toBe('display-name');
		expect(
			container.querySelector('[data-slot="form-field"]')?.classList.contains('fixture-field')
		).toBe(true);
	});

	it('keeps textarea bindings synchronized with the form on reset', async () => {
		const onSubmit = vi.fn();
		render(FormExample, { multiline: true, onSubmit });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		expect(input.tagName).toBe('TEXTAREA');
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada' }));
		await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
		await waitFor(() => expect(input).toHaveProperty('value', ''));
		expect(input.hasAttribute('aria-invalid')).toBe(false);
	});

	it('updates a native input when the form value changes programmatically', async () => {
		const onSubmit = vi.fn();
		render(FormExample, { native: true, onSubmit });
		const input = screen.getByRole('textbox', { name: 'Display name' });
		await fireEvent.click(screen.getByRole('button', { name: 'Set example value' }));
		await waitFor(() => expect(input).toHaveProperty('value', 'Ada'));
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada' }));
	});
});
