export type Hex = `#${string}`;

export type Rgb = {
	r: number;
	g: number;
	b: number;
};

export type Hsv = {
	h: number; // 0-360
	s: number; // 0-100
	v: number; // 0-100
};

// --- Conversion functions using an intermediate RGB step ---

/**
 * Converts a Hex color string to an HSV color object.
 * Chains `hexToRgb` and `rgbToHsv`.
 * @param {string} hex - The hex color string (e.g., "#3498db").
 * @returns {Hsv} - An object with h, s, and v properties.
 */
export function hexToHsv(hex: Hex): Hsv {
	return rgbToHsv(hexToRgb(hex));
}

/**
 * Converts an HSV color object to a Hex color string.
 * Chains `hsvToRgb` and `rgbToHex`.
 * @param {Hsv} hsv - The hsv color object (e.g., { h: 207, s: 76, v: 86 }).
 * @returns {Hex} - The hex color string (e.g., "#3498DB").
 */
export function hsvToHex(hsv: Hsv): Hex {
	return rgbToHex(hsvToRgb(hsv));
}

// --- The base conversion functions (as provided previously) ---

/**
 * Converts a Hex color string to an RGB color object.
 * @param {string} hex - The hex color string.
 * @returns {Rgb}
 */
export function hexToRgb(hex: string): Rgb {
	const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
	const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);

	if (!result) {
		return { r: 0, g: 0, b: 0 };
	}

	return {
		r: Number.parseInt(result[1], 16),
		g: Number.parseInt(result[2], 16),
		b: Number.parseInt(result[3], 16)
	};
}

/**
 * Converts an RGB color object to a Hex color string.
 * @param {Rgb} rgb - The rgb color object.
 * @returns {string}
 */
export function rgbToHex({ r, g, b }: Rgb): Hex {
	const componentToHex = (c: number) => {
		const hex = Math.round(Math.max(0, Math.min(255, c))).toString(16);
		return hex.length === 1 ? `0${hex}` : hex;
	};
	return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`.toUpperCase() as Hex;
}

/**
 * Converts an RGB color object to an HSV color object.
 * @param {Rgb} rgb - The rgb color object.
 * @returns {Hsv}
 */
export function rgbToHsv({ r, g, b }: Rgb): Hsv {
	const r_norm = r / 255;
	const g_norm = g / 255;
	const b_norm = b / 255;

	const max = Math.max(r_norm, g_norm, b_norm);
	const min = Math.min(r_norm, g_norm, b_norm);
	const delta = max - min;
	let h = 0,
		s = 0,
		v = max;

	if (delta !== 0) {
		s = v === 0 ? 0 : delta / v;
		if (max === r_norm) {
			h = ((g_norm - b_norm) / delta) % 6;
		} else if (max === g_norm) {
			h = (b_norm - r_norm) / delta + 2;
		} else {
			h = (r_norm - g_norm) / delta + 4;
		}
	}

	h = Math.round(h * 60);
	if (h < 0) h += 360;

	s = Math.round(s * 100);
	v = Math.round(v * 100);

	return { h, s, v };
}

/**
 * Converts an HSV color object to an RGB color object.
 * This is a more robust version that correctly handles saturation.
 * @param {Hsv} hsv - The hsv color object (e.g., { h: 207, s: 76, v: 86 }).
 * @returns {Rgb} - An object with r, g, and b properties.
 */
export function hsvToRgb({ h, s, v }: Hsv): Rgb {
	const s_norm = s / 100;
	const v_norm = v / 100;
	let r = 0,
		g = 0,
		b = 0;

	if (s_norm === 0) {
		// achromatic (grey)
		r = g = b = v_norm;
	} else {
		const i = Math.floor(h / 60);
		const f = h / 60 - i;
		const p = v_norm * (1 - s_norm);
		const q = v_norm * (1 - f * s_norm);
		const t = v_norm * (1 - (1 - f) * s_norm);

		switch (i % 6) {
			case 0:
				r = v_norm;
				g = t;
				b = p;
				break;
			case 1:
				r = q;
				g = v_norm;
				b = p;
				break;
			case 2:
				r = p;
				g = v_norm;
				b = t;
				break;
			case 3:
				r = p;
				g = q;
				b = v_norm;
				break;
			case 4:
				r = t;
				g = p;
				b = v_norm;
				break;
			case 5:
				r = v_norm;
				g = p;
				b = q;
				break;
		}
	}

	return {
		r: Math.round(r * 255),
		g: Math.round(g * 255),
		b: Math.round(b * 255)
	};
}

export type ColorInput =
	Hex | { type: 'hex'; value: Hex } | { type: 'rgb'; value: Rgb } | { type: 'hsv'; value: Hsv };

export function normalizeToHex(input?: ColorInput): Hex {
	if (!input) return '#FFFFFF';

	if (typeof input === 'string') {
		return input;
	}

	switch (input.type) {
		case 'hex':
			return input.value;
		case 'rgb':
			return rgbToHex(input.value);
		case 'hsv':
			return hsvToHex(input.value);
	}
}
