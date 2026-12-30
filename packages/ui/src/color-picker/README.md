# Color picker

A composable color picker with a two-dimensional saturation and brightness area, a hue slider, a live color swatch, and hexadecimal, RGB, and HSV inputs.

## Files

- `color-picker-provider.svelte` - creates isolated color-picker state and accepts an optional initial color.
- `color-picker-context.svelte.ts` - manages the current hex, RGB, HSV, and luminosity values.
- `color-picker-area.svelte` - interactive saturation and brightness field with pointer and keyboard support.
- `color-picker-hue-slider.svelte` - hue control composed from the shared slider.
- `color-picker-color.svelte` - renders children on a swatch using a contrasting foreground color.
- `color-picker-hex-input.svelte` - edits a six-digit hexadecimal color.
- `color-picker-rgb-input.svelte` - edits red, green, and blue channels.
- `color-picker-hsv-input.svelte` - edits hue, saturation, and value channels.
- `utils.ts` - color format types, conversions, and initial-color normalization.
- `index.ts` - public component, context, and conversion exports.
- `color-picker.stories.svelte` - Storybook examples.
- `test/color-picker.test.ts` - conversion and composed-control tests.

## Usage

```svelte
<script lang="ts">
	import * as ColorPicker from '@repo/ui/color-picker';
</script>

<ColorPicker.Provider initial="#3B82F6">
	<div class="space-y-3">
		<ColorPicker.Area />
		<ColorPicker.HueSlider />
		<ColorPicker.HexInput id="brand-color" />
		<ColorPicker.RgbInput id="brand-rgb" />
		<ColorPicker.HsvInput id="brand-hsv" />
		<ColorPicker.Color class="p-3">Preview</ColorPicker.Color>
	</div>
</ColorPicker.Provider>
```

`Provider` is required and owns state for its descendants; nested providers are independent. `initial` accepts a hex string or a typed hex, RGB, or HSV color object. The initial value defaults to white. While dragging in `Area`, the marker moves continuously within the field, even though saturation and value are rounded to whole percentages. Dragging past an edge keeps the marker and values at that edge without ending the drag. On release, the marker settles at the rounded selection. Arrow keys adjust the selection by one point, or ten with Shift. The hue slider retains its one-degree steps for both pointer and keyboard input.

The hex field accepts six hexadecimal digits, with or without a leading `#`, and applies a complete valid value immediately. Leaving a nonempty invalid draft shows an error and preserves the last valid color. The RGB controls accept values from 0 to 255; HSV accepts hue from 0 to 360 and saturation and value from 0 to 100. Tabbing through the channel inputs without editing does not change the color. `id` on either grouped channel component is used as a prefix for unique channel IDs. All interactive controls expose accessible names.

`Color` is a styled `div` that accepts standard `div` attributes, a class, and child content. It picks black or white text, whichever has the higher contrast against the selected color. The conversion helpers and `ColorInput`, `Hex`, `Rgb`, and `Hsv` types are also exported from the component subpath.

## Styling hooks

The rendered parts expose `data-slot` hooks: `color-picker-area`, `color-picker-area-marker`, `color-picker-hue-slider`, `color-picker-color`, `color-picker-hex-input`, `color-picker-hex-error`, `color-picker-rgb-input`, and `color-picker-hsv-input`. Nested slider and input-group elements retain their shared component slots. `Provider` renders no element of its own.

## Stories and tests

The **UI/Color Picker** stories demonstrate the default blue, a warm starting color, a monochrome starting color, and the mirrored hue track in a right-to-left layout.

From the repository root, run `bun run --cwd packages/ui test -- src/color-picker/test/color-picker.test.ts` for its tests, `bun run --cwd packages/ui check` for Svelte and TypeScript diagnostics, or `bun run --cwd packages/ui storybook` to browse the examples.
