/** Demos are small UI, so sharper screens get a slightly softer image for less GPU work. */
const MAX_SCALE = 1.5;
/** Many phones cannot create a canvas larger than this on either side. */
const MAX_CANVAS = 4096;

type Size = { width: number; height: number };

/**
 * Stacks the previews in the shared canvas and picks one render scale for all of them.
 * Sizes go in as CSS pixels and slots come out as canvas pixels.
 */
export function layoutPreviews(sizes: Size[], pixelRatio: number) {
	const scale = Math.min(
		pixelRatio,
		MAX_SCALE,
		MAX_CANVAS / Math.max(1, ...sizes.map((size) => size.width)),
		MAX_CANVAS /
			Math.max(
				1,
				sizes.reduce((sum, size) => sum + size.height, 0)
			)
	);
	let y = 0;
	const slots = sizes.map((size) => {
		const slot = {
			y,
			width: Math.max(1, Math.floor(size.width * scale)),
			height: Math.max(1, Math.floor(size.height * scale))
		};
		y += slot.height;
		return slot;
	});
	return {
		width: Math.max(1, ...slots.map((slot) => slot.width)),
		height: Math.max(1, y),
		slots
	};
}
