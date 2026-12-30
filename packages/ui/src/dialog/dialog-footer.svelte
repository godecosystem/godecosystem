<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogFooterVariants = tv({
		base: 'bg-muted flex gap-2 border-t p-4 only:border-t-0 [&:first-child:nth-last-child(2):has(+[data-dialog-content-close])]:border-t-0 [[data-slot=alert-dialog-header]+&]:border-t-0 [[data-slot=dialog-header]+&]:border-t-0'
	});
</script>

<script lang="ts">
	import { type WithElementRef } from 'bits-ui';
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
	data-slot="dialog-footer"
	class={cn(dialogFooterVariants(), className)}
	{...restProps}
>
	{@render children?.()}
</div>
