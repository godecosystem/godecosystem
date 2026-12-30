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

<!-- This container is used to handle the responsive width behavior -->
<div
	bind:this={ref}
	data-slot="sidebar-container"
	class={cn(
		'flex min-h-full w-70 flex-col transition-[width] group-data-[open=false]/sidebar:w-13',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
