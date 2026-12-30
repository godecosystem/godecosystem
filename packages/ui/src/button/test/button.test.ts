import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '../index';

describe('Button', () => {
	it('renders a button with its default type and handles clicks', async () => {
		const onclick = vi.fn();
		render(Button, { 'aria-label': 'Save', onclick });
		const button = screen.getByRole('button', { name: 'Save' });
		expect(button.getAttribute('type')).toBe('button');
		await fireEvent.click(button);
		expect(onclick).toHaveBeenCalledOnce();
	});

	it('renders a disabled link without a destination', () => {
		render(Button, { href: '/settings', disabled: true, 'aria-label': 'Settings' });
		const link = screen.getByRole('link', { name: 'Settings' });
		expect(link.hasAttribute('href')).toBe(false);
		expect(link.getAttribute('aria-disabled')).toBe('true');
		expect(link.getAttribute('tabindex')).toBe('-1');
	});

	it('applies size and variant classes', () => {
		render(Button, { size: 'sm', variant: 'secondary', 'aria-label': 'Save' });
		const button = screen.getByRole('button', { name: 'Save' });
		expect(button.classList.contains('h-7')).toBe(true);
		expect(button.classList.contains('bg-secondary')).toBe(true);
	});
});
