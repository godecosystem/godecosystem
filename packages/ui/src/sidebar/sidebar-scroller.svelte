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
	bind:this={ref}
	data-slot="sidebar-scroller"
	class={cn('h-full min-h-0 scrollbar-thin overflow-x-hidden overflow-y-auto', className)}
	{...restProps}
>
	{@render children?.()}
</div>
