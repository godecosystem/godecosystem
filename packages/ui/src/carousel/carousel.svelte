<script lang="ts">
	import { type WithElementRef } from 'bits-ui';
	import { untrack } from 'svelte';

	import { cn } from '..';
	import { type CarouselProps, setEmbla } from './carousel-context.svelte';

	let {
		ref = $bindable(null),
		options = {},
		plugins = [],
		setCtx = () => {},
		orientation = 'horizontal',
		class: className,
		children,
		...restProps
	}: WithElementRef<CarouselProps> = $props();

	const emblaCtx = setEmbla({
		orientation: () => orientation,
		options: () => options,
		plugins: () => plugins
	});

	$effect.pre(() => {
		const callback = setCtx;
		untrack(() => callback(emblaCtx));
		return () => callback(undefined);
	});
</script>

<div
	bind:this={ref}
	data-slot="carousel"
	class={cn('relative select-none', className)}
	role="region"
	aria-roledescription="carousel"
	{...restProps}
>
	{@render children?.()}
</div>
