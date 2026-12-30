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
	data-slot="alert-title"
	class={cn(
		'[&_a]:hover:text-foreground font-bold [&_a]:underline [&_a]:underline-offset-3',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
