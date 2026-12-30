import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import { Root as Slider } from '../index';

describe('Slider', () => {
	it('exposes an accessible value and commits keyboard changes by step', async () => {
		const onValueChange = vi.fn();
		const onValueCommit = vi.fn();
		render(Slider, {
			value: 4,
			maxValue: 10,
			step: 2,
			'aria-label': 'Level',
			onValueChange,
			onValueCommit
		});
		const slider = screen.getByRole('slider', { name: 'Level' });

		await fireEvent.keyDown(slider, { key: 'ArrowRight' });

		expect(slider.getAttribute('aria-valuenow')).toBe('6');
		expect(onValueChange).toHaveBeenCalledWith(6);
		expect(onValueCommit).toHaveBeenCalledWith(6);
	});

	it('clamps the exposed value and keeps disabled sliders out of the tab order', async () => {
		render(Slider, {
			value: 20,
			maxValue: 10,
			disabled: true,
			'aria-label': 'Disabled level'
		});
		const slider = screen.getByRole('slider', { name: 'Disabled level' });

		expect(slider.getAttribute('aria-valuenow')).toBe('10');
		expect(slider.getAttribute('tabindex')).toBe('-1');
		await fireEvent.keyDown(slider, { key: 'ArrowLeft' });
		expect(slider.getAttribute('aria-valuenow')).toBe('10');
	});

	it('moves by the full keyboard increment from an off-grid continuous value', async () => {
		const onValueCommit = vi.fn();
		render(Slider, { value: 4.25, maxValue: 100, 'aria-label': 'Level', onValueCommit });
		const slider = screen.getByRole('slider', { name: 'Level' });

		await fireEvent.keyDown(slider, { key: 'ArrowRight' });
		expect(slider.getAttribute('aria-valuenow')).toBe('5.25');
		await fireEvent.keyDown(slider, { key: 'PageDown' });
		expect(slider.getAttribute('aria-valuenow')).toBe('0');
		expect(onValueCommit.mock.calls).toEqual([[5.25], [0]]);
	});

	it('rejects invalid maxima and steps', () => {
		expect(() => render(Slider, { value: 0, maxValue: 0 })).toThrow(RangeError);
		expect(() => render(Slider, { value: 0, step: 0 })).toThrow(RangeError);
	});
});
