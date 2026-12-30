<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		measure,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLTableRowElement>> & {
		measure?: (node: HTMLTableRowElement) => void;
	} = $props();

	function measureElement(node: HTMLTableRowElement, callback?: typeof measure) {
		callback?.(node);
	}
</script>

<tr
	bind:this={ref}
	use:measureElement={measure}
	data-slot="table-row"
	class={cn(
		'data-selected:bg-muted! hover:[&>th,td]:bg-muted/50 transition-[background-color]',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</tr>
