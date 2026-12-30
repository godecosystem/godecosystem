import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '../index';

describe('Checkbox', () => {
	it('toggles checked state when clicked', async () => {
		render(Checkbox, { 'aria-label': 'Accept terms' });
		const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
		expect(checkbox.getAttribute('aria-checked')).toBe('false');
		await fireEvent.click(checkbox);
		expect(checkbox.getAttribute('aria-checked')).toBe('true');
	});

	it('exposes an indeterminate state', () => {
		render(Checkbox, { indeterminate: true, 'aria-label': 'Select all' });
		expect(
			screen.getByRole('checkbox', { name: 'Select all' }).getAttribute('aria-checked')
		).toBe('mixed');
	});
});
