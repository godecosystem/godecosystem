<script lang="ts">
	import { InputNumber } from '@repo/ui/input';

	import { getColorPicker } from './color-picker-context.svelte';
	import { type Hsv } from './utils';

	let { id }: { id?: string } = $props();

	const colorPicker = getColorPicker();

	const channelMeta = [
		{ key: 'h', label: 'H', max: 360 },
		{ key: 's', label: 'S', max: 100 },
		{ key: 'v', label: 'V', max: 100 }
	] as const satisfies readonly { key: keyof Hsv; label: string; max: number }[];

	let draft = $state<Record<keyof Hsv, string>>({
		h: String(colorPicker.hsv.h),
		s: String(colorPicker.hsv.s),
		v: String(colorPicker.hsv.v)
	});
	let focusedKey = $state<keyof Hsv | null>(null);

	$effect(() => {
		const { h, s, v } = colorPicker.hsv;
		if (focusedKey !== 'h') draft.h = String(h);
		if (focusedKey !== 's') draft.s = String(s);
		if (focusedKey !== 'v') draft.v = String(v);
	});

	function clampChannel(val: number, max: number) {
		return Math.min(Math.max(Math.round(val), 0), max);
	}
</script>

<div data-slot="color-picker-hsv-input" class="flex gap-2">
	{#each channelMeta as { key, label, max } (key)}
		<InputNumber
			id={id ? `${id}-${key}` : undefined}
			aria-label={`${label === 'H' ? 'Hue' : label === 'S' ? 'Saturation' : 'Value'} channel`}
			name="hsv-color-{key}"
			min={0}
			{max}
			increaseLabel={`Increase ${label} channel`}
			decreaseLabel={`Decrease ${label} channel`}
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
					const clamped = clampChannel(value, max);
					draft[key] = String(clamped);
					if (clamped !== colorPicker.hsv[key]) colorPicker.setHsv({ [key]: clamped });
				}
			}
		>
			{#snippet start()}{label}{/snippet}
		</InputNumber>
	{/each}
</div>
