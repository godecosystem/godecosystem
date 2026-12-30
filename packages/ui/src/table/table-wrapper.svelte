<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		scrollClass,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & { scrollClass?: ClassValue } = $props();
</script>

<div class={cn('bg-card overflow-hidden rounded-md border shadow', className)}>
	<div
		bind:this={ref}
		data-slot="table-container"
		class={cn('relative h-full scrollbar-thin overflow-auto', scrollClass)}
		{...restProps}
	>
		{@render children?.()}
	</div>
</div>
