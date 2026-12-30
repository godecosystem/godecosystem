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
	data-slot="select-header"
	class={cn('pointer-events-none sticky top-0 z-10 shrink-0', className)}
	{...restProps}
>
	{@render children?.()}
	<div
		data-slot="select-header-fade"
		aria-hidden="true"
		class="from-popover h-2 shrink-0 bg-linear-to-b to-transparent"
	></div>
</div>
