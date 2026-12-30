<script lang="ts">
	import * as Slider from '../slider';
	import { getColorPicker } from './color-picker-context.svelte';

	const colorPicker = getColorPicker();
</script>

<Slider.Root
	data-slot="color-picker-hue-slider"
	aria-label="Hue"
	step={1}
	maxValue={360}
	bind:value={() => colorPicker.hsv.h, (v) => colorPicker.setHsv({ h: v })}
>
	<Slider.Range
		class="h-2 rtl:[--hue-gradient-direction:to_left]"
		style="background: linear-gradient(var(--hue-gradient-direction, to right),hsl(0,100%,50%),hsl(60,100%,50%),hsl(120,100%,50%),hsl(180,100%,50%),hsl(240,100%,50%),hsl(300,100%,50%),hsl(360,100%,50%));"
	/>
	<Slider.Thumb
		class="size-4 border-2 border-white opacity-100 group-hover:size-4"
		style="background-color: hsl({colorPicker.hsv.h}, 100%, 50%);"
	/>
</Slider.Root>
