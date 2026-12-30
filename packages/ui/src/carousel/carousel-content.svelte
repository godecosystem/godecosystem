<script lang="ts">
	import { type WithElementRef } from 'bits-ui';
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
	data-slot="carousel-content"
	class={cn(
		'flex',
		emblaCtx.orientation === 'horizontal' ? '-ms-4' : '-mt-4 flex-col',
		className
	)}
	data-embla-container=""
	{...restProps}
>
	{@render children?.()}
</div>
