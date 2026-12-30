---
title: 'Color Picker'
description: 'Choose a color using sliders or text inputs.'
---

## Usage

```svelte
<script lang="ts">
	import * as ColorPicker from '@repo/ui/color-picker';
</script>

<ColorPicker.Provider initial="#3B82F6">
	<div>
		<ColorPicker.Area />
		<ColorPicker.HueSlider />
		<ColorPicker.HexInput id="brand-color" />
		<ColorPicker.RgbInput id="brand-rgb" />
		<ColorPicker.HsvInput id="brand-hsv" />
		<ColorPicker.Color>Preview</ColorPicker.Color>
	</div>
</ColorPicker.Provider>
```

## Props

### Provider

| Property  | Type         | Description                                                | Default |
| --------- | ------------ | ---------------------------------------------------------- | ------- |
| `initial` | `ColorInput` | Initial hex string or typed hex, RGB, or HSV color object. | White   |

### RgbInput

| Property | Type     | Description                            | Default |
| -------- | -------- | -------------------------------------- | ------- |
| `id`     | `string` | Prefix for the individual channel IDs. | —       |

### HsvInput

| Property | Type     | Description                            | Default |
| -------- | -------- | -------------------------------------- | ------- |
| `id`     | `string` | Prefix for the individual channel IDs. | —       |

`Provider` is required and owns state for its descendants; nested providers are independent. While dragging in `Area`, the marker moves continuously within the field, even though saturation and value are rounded to whole percentages. Dragging past an edge keeps the marker and values at that edge without ending the drag. On release, the marker settles at the rounded selection. Arrow keys adjust the selection by one point, or ten with Shift. The hue slider retains its one-degree steps for both pointer and keyboard input.

The hex field accepts six hexadecimal digits, with or without a leading `#`, and applies a complete valid value immediately. Leaving a nonempty invalid draft shows an error and preserves the last valid color. The RGB controls accept values from 0 to 255; HSV accepts hue from 0 to 360 and saturation and value from 0 to 100. Tabbing through the channel inputs without editing does not change the color. `id` on either grouped channel component is used as a prefix for unique channel IDs. All interactive controls expose accessible names.

`Color` is a styled `div` that accepts standard `div` attributes, a class, and child content. It picks black or white text, whichever has the higher contrast against the selected color. The conversion helpers and `ColorInput`, `Hex`, `Rgb`, and `Hsv` types are also exported from the component subpath.

## Styling hooks

The rendered parts expose `data-slot` hooks: `color-picker-area`, `color-picker-area-marker`, `color-picker-hue-slider`, `color-picker-color`, `color-picker-hex-input`, `color-picker-hex-error`, `color-picker-rgb-input`, and `color-picker-hsv-input`. Nested slider and input-group elements retain their shared component slots. `Provider` renders no element of its own.

## Stories and tests

The **UI/Color Picker** stories demonstrate the default blue, a warm starting color, a monochrome starting color, and the mirrored hue track in a right-to-left layout.

From the repository root, run `bun run --cwd packages/ui test -- src/color-picker/test/color-picker.test.ts` for its tests, `bun run --cwd packages/ui check` for Svelte and TypeScript diagnostics, or `bun run --cwd packages/ui storybook` to browse the examples.
