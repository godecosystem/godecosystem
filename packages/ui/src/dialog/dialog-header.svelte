<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogHeaderVariants = tv({
		base: 'bg-card flex flex-col gap-2 border-b p-4 only:border-b-0 [&:first-child:nth-last-child(2):has(+[data-dialog-content-close])]:border-b-0'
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
	data-slot="dialog-header"
	class={cn(dialogHeaderVariants(), className)}
	{...restProps}
>
	{@render children?.()}
</div>
