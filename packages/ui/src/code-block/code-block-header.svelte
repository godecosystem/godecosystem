<script lang="ts">
	import { cn } from '..';
	import type { CodeBlockHeaderProps } from './types';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: CodeBlockHeaderProps = $props();
</script>

<div
	bind:this={ref}
	{...restProps}
	data-slot="code-block-header"
	class={cn(
		'bg-muted flex items-center justify-between gap-2 border-b px-4 py-2',
		'group-data-[variant=success]/code-block:border-success group-data-[variant=success]/code-block:bg-transparent',
		'group-data-[variant=warning]/code-block:border-warning group-data-[variant=warning]/code-block:bg-transparent',
		'group-data-[variant=destructive]/code-block:border-destructive group-data-[variant=destructive]/code-block:bg-transparent',
		className
	)}
>
	{@render children?.()}
</div>
