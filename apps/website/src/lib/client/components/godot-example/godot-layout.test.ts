import { describe, expect, it } from 'vitest';

import { layoutPreviews } from './godot-layout.js';

describe('layoutPreviews', () => {
	it('stacks previews and caps the render scale', () => {
		const layout = layoutPreviews(
			[
				{ width: 800, height: 400 },
				{ width: 600, height: 200 }
			],
			3
		);

		expect(layout).toEqual({
			width: 1200,
			height: 900,
			slots: [
				{ y: 0, width: 1200, height: 600 },
				{ y: 600, width: 900, height: 300 }
			]
		});
	});

	it('lowers the scale so many previews still fit a phone canvas', () => {
		const layout = layoutPreviews(Array(14).fill({ width: 360, height: 384 }), 2);

		expect(layout.height).toBeLessThanOrEqual(4096);
		expect(layout.slots).toHaveLength(14);
	});
});
