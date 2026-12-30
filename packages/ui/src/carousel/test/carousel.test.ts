import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

import Fixture from './carousel.test-fixture.svelte';

vi.mock('embla-carousel-svelte', () => ({
	default: () => ({ destroy: () => {} })
}));

it('tracks Embla selection and navigates with buttons and unmodified arrow keys', async () => {
	const listeners = new Map<string, () => void>();
	let index = 0;
	const api = {
		on: vi.fn((name: string, callback: () => void) => {
			listeners.set(name, callback);
			return api;
		}),
		off: vi.fn((name: string) => {
			listeners.delete(name);
			return api;
		}),
		selectedScrollSnap: () => index,
		canScrollNext: () => index === 0,
		canScrollPrev: () => index === 1,
		scrollNext: vi.fn(() => {
			index = 1;
			listeners.get('select')?.();
		}),
		scrollPrev: vi.fn(() => {
			index = 0;
			listeners.get('select')?.();
		})
	};
	const { container, unmount } = render(Fixture);
	const previous = screen.getByRole('button', { name: 'Previous slide' });
	const next = screen.getByRole('button', { name: 'Next slide' });
	expect(previous.hasAttribute('disabled')).toBe(true);
	expect(next.hasAttribute('disabled')).toBe(true);
	const viewport = container.querySelector('[data-slot="carousel-viewport"]');
	if (!viewport) throw new Error('Carousel viewport not found');
	await fireEvent(viewport, new CustomEvent('emblaInit', { detail: api }));
	expect(next.hasAttribute('disabled')).toBe(false);
	await fireEvent.click(next);
	expect(screen.getByTestId('selection').textContent).toBe('1');
	expect(next.hasAttribute('disabled')).toBe(true);
	expect(previous.hasAttribute('disabled')).toBe(false);
	await fireEvent.keyDown(previous, { key: 'ArrowLeft', shiftKey: true });
	expect(api.scrollPrev).not.toHaveBeenCalled();
	await fireEvent.keyDown(previous, { key: 'ArrowLeft' });
	expect(screen.getByTestId('selection').textContent).toBe('0');
	unmount();
	expect(listeners.size).toBe(0);
});
