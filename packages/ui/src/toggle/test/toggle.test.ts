import { Toggle } from '@repo/ui/toggle';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

import Fixture from './toggle.test-fixture.svelte';

it('updates bound state and its children when toggled', async () => {
	render(Fixture);
	const button = screen.getByRole('button', { name: 'Bold off' });
	expect(button.getAttribute('aria-pressed')).toBe('false');
	await fireEvent.click(button);
	expect(button.getAttribute('aria-pressed')).toBe('true');
	expect(button.textContent).toContain('Bold on');
	expect(screen.getByTestId('pressed').textContent).toBe('on');
	await fireEvent.click(button);
	expect(screen.getByTestId('pressed').textContent).toBe('off');
});

it('reports changes and honors disabled state', async () => {
	const onPressedChange = vi.fn();
	render(Toggle, { 'aria-label': 'Bold', onPressedChange });
	await fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
	expect(onPressedChange).toHaveBeenCalledWith(true);
	render(Toggle, { 'aria-label': 'Disabled', pressed: true, disabled: true, onPressedChange });
	await fireEvent.click(screen.getByRole('button', { name: 'Disabled' }));
	expect(screen.getByRole('button', { name: 'Disabled' }).getAttribute('aria-pressed')).toBe(
		'true'
	);
	expect(onPressedChange).toHaveBeenCalledTimes(1);
});
