<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> = $props();
</script>

<span
	bind:this={ref}
	data-slot="command-shortcut"
	class={cn(
		'text-muted-foreground group-data-selected/command-item:text-foreground ml-auto flex items-center gap-1 font-mono text-xs tracking-widest',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</span>
