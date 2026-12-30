<script lang="ts">
	import { type WithElementRef } from 'bits-ui';
	import emblaCarouselSvelte from 'embla-carousel-svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getEmbla } from './carousel-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();

	const emblaCtx = getEmbla();
</script>

<div
	bind:this={ref}
	data-slot="carousel-viewport"
	class={cn(
		'size-full',
		emblaCtx.orientation === 'horizontal'
			? [
					// X-Axis bounds & fade layout
					'overflow-x-clip overflow-y-visible',
					'mask-[linear-gradient(to_right,transparent_0%,black_1rem,black_calc(100%-1rem),transparent_100%)]',
					'mask-no-clip',
					'px-4'
				]
			: [
					// Y-Axis bounds & fade layout
					'overflow-x-visible overflow-y-clip',
					'mask-[linear-gradient(to_bottom,transparent_0%,black_1rem,black_calc(100%-1rem),transparent_100%)]',
					'mask-no-clip',
					'py-4'
				],
		className
	)}
	{...restProps}
	use:emblaCarouselSvelte={{
		options: {
			container: '[data-embla-container]',
			slides: '[data-embla-slide]',
			...emblaCtx.options,
			axis: emblaCtx.orientation === 'horizontal' ? 'x' : 'y'
		},
		plugins: emblaCtx.plugins
	}}
	onemblaInit={emblaCtx.onInit}
>
	{@render children?.()}
</div>
