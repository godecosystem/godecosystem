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
	data-slot="example-controls"
	class={cn('flex flex-wrap items-center gap-3 border-t p-3', className)}
>
	{@render children?.()}
</div>
