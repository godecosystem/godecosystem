import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './pagination.test-fixture.svelte';

it('changes the page size using the shared select trigger', async () => {
	render(Fixture);
	const trigger = screen.getByRole('combobox', { name: 'Rows per page' });
	expect(trigger).toBe(screen.getByTestId('page-size'));
	expect(trigger.textContent).toContain('10');
	expect(trigger.classList.contains('h-7')).toBe(true);
	expect(trigger.classList.contains('bg-secondary')).toBe(true);
	expect(screen.getByTestId('trigger-ref').textContent).toBe('Rows per page');

	await fireEvent.click(trigger);
	await fireEvent.pointerUp(screen.getByRole('option', { name: '25' }));
	expect(trigger.textContent).toContain('25');
});
