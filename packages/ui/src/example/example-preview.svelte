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
	data-slot="example-preview"
	class={cn(
		'from-muted to-background flex min-h-32 items-center justify-center bg-linear-to-br p-6',
		className
	)}
>
	{@render children?.()}
</div>
