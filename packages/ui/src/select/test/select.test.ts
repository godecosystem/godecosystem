import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

import Fixture from './select.test-fixture.svelte';

it('selects and binds a single value', async () => {
	render(Fixture);
	const trigger = screen.getByRole('combobox', { name: 'Fruit' });
	expect(trigger.tagName).toBe('BUTTON');
	expect(trigger.getAttribute('type')).toBe('button');
	expect(trigger.classList.contains('h-7')).toBe(true);
	expect(trigger.classList.contains('bg-secondary')).toBe(true);
	expect(screen.getByTestId('trigger-ref').textContent).toBe('Fruit');
	await fireEvent.click(trigger);
	expect(document.querySelector('[data-slot="select-separator"]')).not.toBeNull();
	await fireEvent.pointerUp(screen.getByRole('option', { name: 'Apple' }));
	expect(screen.getByTestId('single').textContent).toBe('apple');
});

it('renders a disabled trigger', () => {
	render(Fixture);
	expect(screen.getByRole('combobox', { name: 'Disabled fruit' }).hasAttribute('disabled')).toBe(
		true
	);
});

it('binds multiple selected values', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('combobox', { name: 'Fruits' }));
	await fireEvent.pointerUp(screen.getByRole('option', { name: 'Apple' }));
	await fireEvent.pointerUp(screen.getByRole('option', { name: 'Pear' }));
	expect(screen.getByTestId('multiple').textContent).toBe('apple,pear');
});

it('composes custom sections and updates scroll controls at each bound', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('combobox', { name: 'Custom fruit' }));
	expect(screen.getByText('Custom header')).toBeTruthy();
	expect(screen.getByText('Custom footer')).toBeTruthy();
	const viewport = document.querySelector<HTMLElement>('[data-slot="select-scroller"]');
	expect(viewport).not.toBeNull();
	if (!viewport) throw new Error('Select viewport was not rendered');
	expect(viewport).toBe(screen.getByTestId('custom-scroller'));
	expect(viewport.classList.contains('custom-scroller')).toBe(true);
	expect(screen.getByTestId('scroller-ref').textContent).toBe('select-scroller');
	expect(viewport.querySelector('[data-slot="select-header"]')).not.toBeNull();
	Object.defineProperties(viewport, {
		clientHeight: { configurable: true, value: 100 },
		scrollHeight: { configurable: true, value: 300 }
	});
	await fireEvent.scroll(viewport);
	expect(screen.getByTestId('always-up').parentElement?.getAttribute('data-slot')).toBe(
		'select-header'
	);
	expect(screen.queryByTestId('up-wrapper')).toBeNull();
	expect(screen.queryByTestId('down-wrapper')).not.toBeNull();
	viewport.scrollTop = 200;
	await fireEvent.scroll(viewport);
	expect(screen.queryByTestId('up-wrapper')).not.toBeNull();
	expect(screen.queryByTestId('down-wrapper')).toBeNull();
	await fireEvent.pointerUp(screen.getByRole('option', { name: 'Pear' }));
});

it('stops hover scrolling when the select unmounts', async () => {
	const { unmount } = render(Fixture);
	await fireEvent.click(screen.getByRole('combobox', { name: 'Custom fruit' }));
	const viewport = document.querySelector<HTMLElement>('[data-slot="select-scroller"]');
	if (!viewport) throw new Error('Select viewport was not rendered');
	Object.defineProperties(viewport, {
		clientHeight: { configurable: true, value: 100 },
		scrollHeight: { configurable: true, value: 300 }
	});
	const scrollBy = vi.fn();
	viewport.scrollBy = scrollBy;
	await fireEvent.scroll(viewport);
	vi.useFakeTimers();
	try {
		const button = screen
			.getByTestId('down-wrapper')
			.querySelector<HTMLElement>('[data-slot="select-scroll-down-button"]');
		if (!button) throw new Error('Scroll button was not rendered');
		await fireEvent.pointerEnter(button);
		vi.advanceTimersByTime(50);
		expect(scrollBy).toHaveBeenCalledTimes(1);
		unmount();
		vi.advanceTimersByTime(200);
		expect(scrollBy).toHaveBeenCalledTimes(1);
	} finally {
		vi.useRealTimers();
	}
});
