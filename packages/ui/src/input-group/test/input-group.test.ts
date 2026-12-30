import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './input-group.test-fixture.svelte';

it('focuses and binds the input without intercepting button actions', async () => {
	render(Fixture);
	const input = screen.getByRole('textbox', { name: 'Website' });
	await fireEvent.click(screen.getByText('Prefix'));
	expect(document.activeElement).toBe(input);
	await fireEvent.input(input, { target: { value: 'example.com' } });
	expect(screen.getByTestId('value').textContent).toBe('example.com');
	await fireEvent.click(screen.getByRole('button', { name: 'Check' }));
	expect(screen.getByTestId('actions').textContent).toBe('1');
});

it('renders a textarea and focuses it from an addon', async () => {
	render(Fixture);
	const textarea = screen.getByRole('textbox', { name: 'Notes' });
	expect(textarea.tagName).toBe('TEXTAREA');
	await fireEvent.click(screen.getByText('Notes'));
	expect(document.activeElement).toBe(textarea);
});
