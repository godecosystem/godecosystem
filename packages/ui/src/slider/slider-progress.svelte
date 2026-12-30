<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	export type SliderProgressProps = WithElementRef<HTMLAttributes<HTMLSpanElement>>;
</script>

<script lang="ts">
	import { cn } from '..';
	let {
		ref = $bindable(null),
		children,
		class: className,
		...restProps
	}: SliderProgressProps = $props();
</script>

<span
	bind:this={ref}
	class={cn(
		'bg-primary block size-full rounded-full transition-colors [--slider-direction:1] rtl:[--slider-direction:-1]',
		'group-data-[orientation=horizontal]:translate-x-[calc((var(--slider-percentage)-100%)*var(--slider-direction))] group-data-[orientation=vertical]:translate-y-[calc(100%-var(--slider-percentage))]',
		className
	)}
	{...restProps}
	data-slot="slider-progress"
	aria-hidden="true"
>
	{@render children?.()}
</span>
