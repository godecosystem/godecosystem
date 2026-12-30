<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLTableAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLTableAttributes> = $props();
</script>

<table
	bind:this={ref}
	data-slot="table"
	class={cn('w-full table-auto caption-bottom', className)}
	{...restProps}
>
	{@render children?.()}
</table>
