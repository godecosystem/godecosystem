import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './sheet.test-fixture.svelte';

it.each(['top', 'right', 'bottom', 'left'] as const)(
	'opens an accessible %s sheet and closes it from its close control',
	async (side) => {
		render(Fixture, { side });
		expect(screen.getByTestId('open-state').textContent).toBe('closed');
		await fireEvent.click(screen.getByRole('button', { name: 'Open settings' }));

		const dialog = screen.getByRole('dialog', { name: 'Settings' });
		expect(dialog.getAttribute('data-side')).toBe(side);
		expect(screen.getByText('Manage your preferences.')).not.toBeNull();
		expect(screen.getByTestId('open-state').textContent).toBe('open');

		await fireEvent.click(screen.getByRole('button', { name: 'Close' }));
		expect(dialog.getAttribute('data-state')).toBe('closed');
		expect(screen.getByTestId('open-state').textContent).toBe('closed');
	}
);
