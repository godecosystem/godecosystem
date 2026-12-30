<script module lang="ts">
	import { tv } from 'tailwind-variants';

	export const dialogBodyVariants = tv({
		base: 'relative grow scrollbar-thin overflow-y-auto p-4'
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
	data-slot="dialog-body"
	class={cn(dialogBodyVariants(), className)}
	{...restProps}
>
	{@render children?.()}
</div>
