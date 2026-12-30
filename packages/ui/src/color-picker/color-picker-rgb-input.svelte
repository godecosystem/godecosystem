<script lang="ts">
	import { InputNumber } from '@repo/ui/input';

	import { getColorPicker } from './color-picker-context.svelte';
	import { type Rgb } from './utils';

	let { id }: { id?: string } = $props();

	const colorPicker = getColorPicker();

	const channels = ['r', 'g', 'b'] as const satisfies readonly (keyof Rgb)[];

	let draft = $state<Record<keyof Rgb, string>>({
		r: String(colorPicker.rgb.r),
		g: String(colorPicker.rgb.g),
		b: String(colorPicker.rgb.b)
	});
	let focusedKey = $state<keyof Rgb | null>(null);

	$effect(() => {
		const { r, g, b } = colorPicker.rgb;
		if (focusedKey !== 'r') draft.r = String(r);
		if (focusedKey !== 'g') draft.g = String(g);
		if (focusedKey !== 'b') draft.b = String(b);
	});

	function clampChannel(val: number, max: number) {
		return Math.min(Math.max(Math.round(val), 0), max);
	}
</script>

<div data-slot="color-picker-rgb-input" class="flex gap-2">
	{#each channels as key (key)}
		<InputNumber
			id={id ? `${id}-${key}` : undefined}
			aria-label={`${key.toUpperCase()} channel`}
			name="rgb-color-{key}"
			min={0}
			max={255}
			increaseLabel={`Increase ${key.toUpperCase()} channel`}
			decreaseLabel={`Decrease ${key.toUpperCase()} channel`}
			placeholder="0"
			onfocus={() => (focusedKey = key)}
			onblur={() => (focusedKey = null)}
			bind:value={
				() => (draft[key] === '' ? undefined : Number(draft[key])),
				(value) => {
					if (value === undefined || !Number.isFinite(value)) {
						draft[key] = '';
						return;
					}
					const clamped = clampChannel(value, 255);
					draft[key] = String(clamped);
					if (clamped !== colorPicker.rgb[key]) colorPicker.setRgb({ [key]: clamped });
				}
			}
		>
			{#snippet start()}{key.toUpperCase()}{/snippet}
		</InputNumber>
	{/each}
</div>
