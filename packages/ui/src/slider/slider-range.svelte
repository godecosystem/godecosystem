<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	export type SliderRangeProps = WithElementRef<HTMLAttributes<HTMLSpanElement>>;
</script>

<script lang="ts">
	import { cn } from '..';
	let {
		ref = $bindable(null),
		children,
		class: className,
		...restProps
	}: SliderRangeProps = $props();
</script>

<span
	bind:this={ref}
	class={cn(
		'bg-muted relative block h-1 w-full overflow-hidden rounded-full group-data-[orientation=vertical]:mx-auto group-data-[orientation=vertical]:h-full group-data-[orientation=vertical]:w-1',
		className
	)}
	{...restProps}
	data-slot="slider-range"
	aria-hidden="true"
>
	{@render children?.()}
</span>
