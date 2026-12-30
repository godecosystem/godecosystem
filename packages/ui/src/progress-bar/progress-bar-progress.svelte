<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	export type ProgressBarProgressProps = WithElementRef<HTMLAttributes<HTMLSpanElement>>;
</script>

<script lang="ts">
	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ProgressBarProgressProps = $props();
</script>

<span
	bind:this={ref}
	class={cn(
		'bg-primary block size-full rounded-full transition-transform duration-300 ease-out [--progress-bar-direction:1] motion-reduce:transition-none rtl:[--progress-bar-direction:-1]',
		'translate-x-[calc((var(--progress-bar-fraction)-1)*100%*var(--progress-bar-direction))]',
		className
	)}
	{...restProps}
	data-slot="progress-bar-progress"
	aria-hidden="true"
>
	{@render children?.()}
</span>
