import { Switch } from '@repo/ui/switch';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

it('toggles and reports its checked state', async () => {
	const onCheckedChange = vi.fn();
	render(Switch, { 'aria-label': 'Notifications', onCheckedChange });
	const control = screen.getByRole('switch', { name: 'Notifications' });
	expect(control.getAttribute('aria-checked')).toBe('false');
	await fireEvent.click(control);
	expect(control.getAttribute('aria-checked')).toBe('true');
	expect(onCheckedChange).toHaveBeenCalledWith(true);
});

it('does not toggle when disabled', async () => {
	render(Switch, { 'aria-label': 'Notifications', disabled: true });
	const control = screen.getByRole('switch', { name: 'Notifications' });
	await fireEvent.click(control);
	expect(control.getAttribute('aria-checked')).toBe('false');
});
