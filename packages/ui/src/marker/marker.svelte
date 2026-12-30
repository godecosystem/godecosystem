<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	class={cn(
		'group/marker relative my-6 flex w-full items-center gap-2',
		'before:bg-border after:bg-border before:h-px before:min-w-0 before:flex-1 after:h-px after:min-w-0 after:flex-1',
		className
	)}
	data-slot="marker"
	bind:this={ref}
	{...restProps}
>
	{@render children?.()}
</div>
