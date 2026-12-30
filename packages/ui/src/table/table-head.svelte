<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLThAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLThAttributes> = $props();
</script>

<th
	bind:this={ref}
	data-slot="table-head"
	class={cn('text-muted-foreground p-3 text-sm font-medium whitespace-nowrap', className)}
	{...restProps}
>
	{@render children?.()}
</th>
