<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLTableSectionElement>> = $props();
</script>

<tfoot
	bind:this={ref}
	data-slot="table-footer"
	class={cn(
		'bg-muted text-muted-foreground shadow-border sticky bottom-0 z-10 shadow-[0_-1px]',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</tfoot>
