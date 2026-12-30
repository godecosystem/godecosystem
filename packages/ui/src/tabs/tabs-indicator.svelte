<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="tabs-list-indicator"
	aria-hidden="true"
	class={cn('bg-card pointer-events-none absolute hidden rounded-md border shadow-sm', className)}
	{...restProps}
></div>
