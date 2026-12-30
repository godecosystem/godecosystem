import { Textarea } from '@repo/ui/textarea';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

it('accepts text and forwards validation attributes', async () => {
	render(Textarea, { 'aria-label': 'Summary', 'aria-invalid': true });
	const input = screen.getByRole('textbox', { name: 'Summary' });
	await fireEvent.input(input, { target: { value: 'A summary' } });
	expect((input as HTMLTextAreaElement).value).toBe('A summary');
	expect(input.getAttribute('aria-invalid')).toBe('true');
});

it('defaults to a small auto-sizing textarea', () => {
	render(Textarea, { 'aria-label': 'Summary' });
	const input = screen.getByRole('textbox', { name: 'Summary' });
	expect(input.classList.contains('resize-none')).toBe(true);
	expect(input.classList.contains('field-sizing-content')).toBe(true);
	expect(input.classList.contains('min-h-9')).toBe(true);
	expect(input.hasAttribute('variant')).toBe(false);
});

it('supports a large auto-sizing textarea and class overrides', () => {
	render(Textarea, { 'aria-label': 'Summary', variant: 'large' });
	const input = screen.getByRole('textbox', { name: 'Summary' });
	expect(input.classList.contains('resize-none')).toBe(false);
	expect(input.classList.contains('field-sizing-content')).toBe(true);
	expect(input.classList.contains('min-h-36')).toBe(true);
	expect(input.hasAttribute('variant')).toBe(false);

	render(Textarea, { 'aria-label': 'Custom', variant: 'large', class: 'min-h-48' });
	const customInput = screen.getByRole('textbox', { name: 'Custom' });
	expect(customInput.classList.contains('min-h-36')).toBe(false);
	expect(customInput.classList.contains('min-h-48')).toBe(true);
});
