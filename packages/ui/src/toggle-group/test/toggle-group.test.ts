import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './toggle-group.test-fixture.svelte';

it('preserves an explicitly mixed pressed state', () => {
	render(Fixture);
	expect(screen.getByRole('button', { name: 'Mixed bold' }).getAttribute('aria-pressed')).toBe(
		'mixed'
	);
});

it('binds single selection without affecting a separate multiple-selection group', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('radio', { name: 'Center' }));
	expect(screen.getByTestId('alignment').textContent).toBe('center');
	expect(screen.getByRole('radio', { name: 'Left' }).getAttribute('aria-checked')).toBe('false');
	expect(screen.getByTestId('emphasis').textContent).toBe('');
});

it('binds independent multiple selections and deselections', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
	await fireEvent.click(screen.getByRole('button', { name: 'Italic' }));
	expect(screen.getByTestId('emphasis').textContent).toBe('bold,italic');
	await fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
	expect(screen.getByTestId('emphasis').textContent).toBe('italic');
	expect(screen.getByRole('button', { name: 'Unavailable action' })).toHaveProperty(
		'disabled',
		true
	);
});
