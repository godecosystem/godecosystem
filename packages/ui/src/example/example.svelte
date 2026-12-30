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
	{...restProps}
	data-slot="example"
	class={cn('bg-card text-card-foreground min-w-0 overflow-hidden rounded-xl border', className)}
>
	{@render children?.()}
</div>
