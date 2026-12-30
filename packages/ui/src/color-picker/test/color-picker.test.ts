import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import * as ColorPicker from '../index';
import { hexToHsv, hexToRgb, hsvToHex, normalizeToHex, rgbToHex } from '../utils';
import Fixture from './color-picker.test-fixture.svelte';

describe('Color picker', () => {
	it('converts between supported color formats', () => {
		expect(hexToRgb('#abc')).toEqual({ r: 170, g: 187, b: 204 });
		expect(hexToHsv('#FF0000')).toEqual({ h: 0, s: 100, v: 100 });
		expect(hsvToHex({ h: 120, s: 100, v: 100 })).toBe('#00FF00');
		expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
		expect(normalizeToHex({ type: 'rgb', value: { r: 0, g: 0, b: 255 } })).toBe('#0000FF');
	});

	it('exports a provider and initializes all controls from the same color', () => {
		expect(ColorPicker.Provider).toBeDefined();
		render(Fixture);

		expect(screen.getByRole('textbox', { name: 'Hex color' })).toHaveProperty(
			'value',
			'336699'
		);
		expect(screen.getByRole('slider', { name: 'Hue' }).getAttribute('aria-valuenow')).toBe(
			'210'
		);
		expect(
			screen.getByRole('button', { name: 'Saturation and brightness selector' })
		).toBeTruthy();
		expect(screen.getByRole('spinbutton', { name: 'R channel' })).toHaveProperty('value', '51');
	});

	it('synchronizes hex edits across RGB and HSV controls', async () => {
		render(Fixture);
		const hex = screen.getByRole('textbox', { name: 'Hex color' });

		await fireEvent.input(hex, { target: { value: 'FF0000' } });

		expect(screen.getByRole('spinbutton', { name: 'R channel' })).toHaveProperty(
			'value',
			'255'
		);
		expect(screen.getByRole('spinbutton', { name: 'G channel' })).toHaveProperty('value', '0');
		expect(screen.getByRole('spinbutton', { name: 'Hue channel' })).toHaveProperty(
			'value',
			'0'
		);
	});

	it('updates the shared color when a channel is stepped', async () => {
		render(Fixture);
		await fireEvent.click(screen.getByRole('button', { name: 'Increase R channel' }));
		expect(screen.getByRole('spinbutton', { name: 'R channel' })).toHaveProperty('value', '52');
		expect(screen.getByRole('textbox', { name: 'Hex color' })).toHaveProperty(
			'value',
			'346699'
		);
	});

	it('exposes picker slots on rendered parts without replacing nested shared slots', () => {
		render(Fixture);
		const area = screen.getByRole('button', { name: 'Saturation and brightness selector' });
		const hue = screen.getByRole('slider', { name: 'Hue' });

		expect(area.matches('[data-slot="color-picker-area"]')).toBe(true);
		expect(area.querySelector('[data-slot="color-picker-area-marker"]')).not.toBeNull();
		expect(hue.matches('[data-slot="color-picker-hue-slider"]')).toBe(true);
		expect(hue.querySelector('[data-slot="slider-thumb"]')).not.toBeNull();
		expect(screen.getByText('Preview').matches('[data-slot="color-picker-color"]')).toBe(true);
		for (const [role, name, slot] of [
			['textbox', 'Hex color', 'color-picker-hex-input'],
			['spinbutton', 'R channel', 'color-picker-rgb-input'],
			['spinbutton', 'Hue channel', 'color-picker-hsv-input']
		]) {
			const input = screen.getByRole(role, { name });
			expect(input.matches('[data-slot="input-group-control"]')).toBe(true);
			expect(input.closest(`[data-slot="${slot}"]`)).not.toBeNull();
		}
	});

	it('preserves the exact color when leaving an HSV input without editing it', async () => {
		render(Fixture);
		const hue = screen.getByRole('spinbutton', { name: 'Hue channel' });

		await fireEvent.focus(hue);
		await fireEvent.blur(hue);

		expect(screen.getByRole('textbox', { name: 'Hex color' })).toHaveProperty(
			'value',
			'336699'
		);
		expect(screen.getByRole('spinbutton', { name: 'R channel' })).toHaveProperty('value', '51');
	});

	it('keeps invalid hex feedback visible until the entry is corrected', async () => {
		render(Fixture);
		const hex = screen.getByRole('textbox', { name: 'Hex color' });

		await fireEvent.focus(hex);
		await fireEvent.input(hex, { target: { value: '00F' } });
		await fireEvent.blur(hex);

		expect(hex).toHaveProperty('value', '00F');
		expect(hex.getAttribute('aria-invalid')).toBe('true');
		const error = screen.getByRole('alert');
		expect(error.getAttribute('data-slot')).toBe('color-picker-hex-error');
		expect(hex.getAttribute('aria-describedby')).toBe(error.id);
		expect(screen.getByRole('spinbutton', { name: 'R channel' })).toHaveProperty('value', '51');

		await fireEvent.focus(hex);
		await fireEvent.input(hex, { target: { value: '#00FF00' } });
		await fireEvent.blur(hex);

		expect(hex).toHaveProperty('value', '00FF00');
		expect(hex.getAttribute('aria-invalid')).toBeNull();
		expect(screen.queryByRole('alert')).toBeNull();
		expect(screen.getByRole('spinbutton', { name: 'G channel' })).toHaveProperty(
			'value',
			'255'
		);
	});

	it('chooses readable swatch text on both dark colors and pure red', async () => {
		render(Fixture);
		const preview = screen.getByText('Preview');
		expect(preview.style.color).toBe('white');

		await fireEvent.input(screen.getByRole('textbox', { name: 'Hex color' }), {
			target: { value: 'FF0000' }
		});

		expect(preview.style.backgroundColor).toBe('rgb(255, 0, 0)');
		expect(preview.style.color).toBe('black');
	});

	it('updates saturation with keyboard input in the color area', async () => {
		render(Fixture);
		const area = screen.getByRole('button', { name: 'Saturation and brightness selector' });

		await fireEvent.keyDown(area, { key: 'ArrowRight' });

		expect(screen.getByRole('spinbutton', { name: 'Saturation channel' })).toHaveProperty(
			'value',
			'68'
		);
	});

	it('moves the area marker between whole-number values and settles it on release', async () => {
		render(Fixture);
		const area = screen.getByRole('button', { name: 'Saturation and brightness selector' });
		const marker = area.querySelector('span');
		const saturation = screen.getByRole('spinbutton', { name: 'Saturation channel' });
		const value = screen.getByRole('spinbutton', { name: 'Value channel' });
		vi.spyOn(area, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
		const releasePointerCapture = vi.fn();
		Object.defineProperties(area, {
			setPointerCapture: { value: vi.fn() },
			hasPointerCapture: { value: vi.fn(() => true) },
			releasePointerCapture: { value: releasePointerCapture }
		});
		const pointer = { pointerId: 1, pointerType: 'mouse' };

		await fireEvent.pointerDown(area, {
			...pointer,
			button: 0,
			clientX: 33.25,
			clientY: 44.75
		});
		expect(marker?.style.left).toBe('33.25%');
		expect(marker?.style.top).toBe('44.75%');
		expect(saturation).toHaveProperty('value', '33');
		expect(value).toHaveProperty('value', '55');

		await fireEvent.pointerMove(area, { ...pointer, clientX: 33.375, clientY: 44.75 });
		expect(marker?.style.left).toBe('33.375%');
		expect(saturation).toHaveProperty('value', '33');

		await fireEvent.pointerMove(area, { ...pointer, clientX: -20, clientY: 120 });
		expect(saturation).toHaveProperty('value', '0');
		expect(value).toHaveProperty('value', '0');

		await fireEvent.pointerMove(area, { ...pointer, clientX: 33.25, clientY: 44.75 });
		expect(marker?.style.left).toBe('33.25%');
		await fireEvent.pointerUp(area, { ...pointer, clientX: 33.25, clientY: 44.75 });
		expect(marker?.style.left).toBe('33%');
		expect(marker?.style.top).toBe('45%');
		expect(releasePointerCapture).toHaveBeenCalledWith(1);
	});
});
