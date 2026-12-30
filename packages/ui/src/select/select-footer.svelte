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
	data-slot="select-footer"
	class={cn('pointer-events-none sticky bottom-0 z-10 shrink-0', className)}
	{...restProps}
>
	<div
		data-slot="select-footer-fade"
		aria-hidden="true"
		class="from-popover h-2 shrink-0 bg-linear-to-t to-transparent"
	></div>
	{@render children?.()}
</div>
