<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getColorPicker } from './color-picker-context.svelte';

	type Props = HTMLAttributes<HTMLDivElement> & {
		children?: Snippet;
	};

	let { class: className, children, ...restProps }: Props = $props();

	const colorPicker = getColorPicker();
	const foreground = $derived.by(() => {
		const luminance = colorPicker.luminosity;
		const blackContrast = (luminance + 0.05) / 0.05;
		const whiteContrast = 1.05 / (luminance + 0.05);
		return blackContrast >= whiteContrast ? 'black' : 'white';
	});
</script>

<div
	{...restProps}
	class={cn('', className)}
	style:background-color={colorPicker.hex}
	style:color={foreground}
	data-slot="color-picker-color"
>
	{@render children?.()}
</div>
