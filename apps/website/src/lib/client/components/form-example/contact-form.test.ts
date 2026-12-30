import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, expect, it } from 'vitest';

import ContactForm from './contact-form.svelte';
import { contactSchema } from './contact-schema';
import { contactSchema as zodContactSchema } from './contact-schema.zod';

afterEach(cleanup);

it.each([
	['Valibot', contactSchema],
	['Zod', zodContactSchema]
])('%s schema validates raw lengths without changing values', async (_name, schema) => {
	expect(
		(await schema['~standard'].validate({ name: 'A', message: '1234567890' })).issues
	).toBeDefined();
	expect(
		(await schema['~standard'].validate({ name: 'AB', message: '123456789' })).issues
	).toBeDefined();
	const values = { name: '  ', message: '          ' };
	expect(await schema['~standard'].validate(values)).toMatchObject({ value: values });
});

it('validates, submits and resets the example form', async () => {
	const { container } = render(ContactForm, {
		defaultValues: { name: 'Alex Morgan', message: '' }
	});

	const name = screen.getByRole('textbox', { name: 'Your name' });
	const message = screen.getByRole('textbox', { name: 'Your message' });
	expect(name).toHaveProperty('value', 'Alex Morgan');
	await fireEvent.input(name, { target: { value: '' } });
	await fireEvent.input(message, { target: { value: '         ' } });

	await fireEvent.click(screen.getByRole('button', { name: 'Try submitting' }));
	expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
	expect(await screen.findByText('Enter at least 10 characters.')).toBeTruthy();
	expect(name.getAttribute('aria-invalid')).toBe('true');

	await fireEvent.input(name, { target: { value: ' Alex ' } });
	await fireEvent.input(message, { target: { value: 'A thoughtful message' } });
	await waitFor(() => {
		expect(container.querySelector('[data-slot="form-debug"]')?.textContent).toContain(
			'A thoughtful message'
		);
	});
	await waitFor(() => {
		expect(screen.queryByText('Enter at least 2 characters.')).toBeNull();
		expect(screen.queryByText('Enter at least 10 characters.')).toBeNull();
	});

	await fireEvent.click(screen.getByRole('button', { name: 'Try submitting' }));
	expect(await screen.findByText('Submitted successfully.')).toBeTruthy();
	await fireEvent.input(name, { target: { value: 'Alexandra' } });
	await fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
	expect(name).toHaveProperty('value', 'Alex Morgan');
	expect(message).toHaveProperty('value', '');
});

it('reveals schema errors after a non-empty blur and clears them as the value changes', async () => {
	render(ContactForm, { defaultValues: { name: '', message: '' } });
	const name = screen.getByRole('textbox', { name: 'Your name' });

	await fireEvent.blur(name);
	expect(screen.queryByText('Enter at least 2 characters.')).toBeNull();
	await fireEvent.input(name, { target: { value: 'A' } });
	expect(screen.queryByText('Enter at least 2 characters.')).toBeNull();
	await fireEvent.blur(name);
	expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
	await fireEvent.input(name, { target: { value: 'Ada' } });
	await waitFor(() => expect(screen.queryByText('Enter at least 2 characters.')).toBeNull());
});

it('validates a prefilled invalid value on blur', async () => {
	render(ContactForm, { defaultValues: { name: 'A', message: '' } });
	await fireEvent.blur(screen.getByRole('textbox', { name: 'Your name' }));
	expect(await screen.findByText('Enter at least 2 characters.')).toBeTruthy();
});
