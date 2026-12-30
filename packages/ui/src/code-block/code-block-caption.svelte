<script lang="ts">
	import { cn } from '..';
	import type { CodeBlockCaptionProps } from './types';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: CodeBlockCaptionProps = $props();
</script>

<!-- svelte-ignore a11y_figcaption_parent (Consumers place Caption directly inside Figure.) -->
<figcaption
	bind:this={ref}
	{...restProps}
	data-slot="code-block-caption"
	class={cn(
		'text-muted-foreground bg-muted border-t px-4 py-2 text-sm',
		'group-data-[variant=success]/code-block:border-success group-data-[variant=success]/code-block:text-success group-data-[variant=success]/code-block:bg-transparent',
		'group-data-[variant=warning]/code-block:border-warning group-data-[variant=warning]/code-block:text-warning group-data-[variant=warning]/code-block:bg-transparent',
		'group-data-[variant=destructive]/code-block:border-destructive group-data-[variant=destructive]/code-block:text-destructive group-data-[variant=destructive]/code-block:bg-transparent',
		className
	)}
>
	{@render children?.()}
</figcaption>
