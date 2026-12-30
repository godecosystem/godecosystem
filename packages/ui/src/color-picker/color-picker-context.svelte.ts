import { createContext } from 'svelte';

import {
	type ColorInput,
	type Hex,
	hexToHsv,
	hexToRgb,
	type Hsv,
	hsvToHex,
	hsvToRgb,
	normalizeToHex,
	type Rgb,
	rgbToHex,
	rgbToHsv
} from './utils';

export type InitialColorGetter = () => ColorInput | undefined;

class ColorPicker {
	#hex: Hex = $state('#000000');
	#hsv: Hsv = $state({ h: 0, s: 0, v: 0 });
	#rgb: Rgb = $state({ r: 0, g: 0, b: 0 });

	constructor(getInitial?: InitialColorGetter) {
		this.hex = normalizeToHex(getInitial?.());
	}

	public get hex(): Hex {
		return this.#hex;
	}

	public set hex(value: Hex) {
		this.#hex = value;
		this.#hsv = hexToHsv(value);
		this.#rgb = hexToRgb(value);
	}

	public get hsv(): Hsv {
		return this.#hsv;
	}

	public get rgb(): Rgb {
		return this.#rgb;
	}

	public setHsv(partial: Partial<Hsv>) {
		const next = { ...this.#hsv, ...partial };
		this.#hsv = next;
		this.#hex = hsvToHex(next);
		this.#rgb = hsvToRgb(next);
	}

	public setRgb(partial: Partial<Rgb>) {
		const next = { ...this.#rgb, ...partial };
		this.#rgb = next;
		this.#hex = rgbToHex(next);
		this.#hsv = rgbToHsv(next);
	}

	public get luminosity(): number {
		const { r, g, b } = this.#rgb;
		const linearize = (channel: number) => {
			const srgb = channel / 255;
			return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
	}
}

const [getColorPicker, set] = createContext<ColorPicker>();

export { getColorPicker };

export function setColorPicker(getInitial?: InitialColorGetter) {
	return set(new ColorPicker(getInitial));
}

export type { ColorPicker };
