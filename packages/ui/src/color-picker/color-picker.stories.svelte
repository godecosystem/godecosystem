<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as ColorPicker from './';

	const { Story } = defineMeta({
		title: 'UI/Color Picker',
		component: ColorPicker.Provider,
		tags: ['autodocs']
	});
</script>

{#snippet picker(initial: ColorPicker.ColorInput)}
	<ColorPicker.Provider {initial}>
		<div class="w-full max-w-md space-y-3 rounded-lg border p-4">
			<ColorPicker.Area />
			<ColorPicker.HueSlider />
			<ColorPicker.HexInput id="story-color" />
			<ColorPicker.RgbInput id="story-rgb" />
			<ColorPicker.HsvInput id="story-hsv" />
			<ColorPicker.Color class="p-3 font-medium">Color preview</ColorPicker.Color>
			<p class="text-muted-foreground text-sm">
				Drag the area marker to see it move smoothly while the HSV fields show whole
				numbers.
			</p>
		</div>
	</ColorPicker.Provider>
{/snippet}

<Story name="Default">
	{#snippet template()}
		{@render picker('#3B82F6')}
	{/snippet}
</Story>

<Story name="Warm color">
	{#snippet template()}
		{@render picker('#E76F51')}
	{/snippet}
</Story>

<Story name="Monochrome">
	{#snippet template()}
		{@render picker('#808080')}
	{/snippet}
</Story>

<Story name="Right to left hue slider">
	{#snippet template()}
		<div dir="rtl" class="w-full max-w-md">
			<ColorPicker.Provider initial="#FFFF00">
				<ColorPicker.HueSlider />
			</ColorPicker.Provider>
		</div>
	{/snippet}
</Story>
