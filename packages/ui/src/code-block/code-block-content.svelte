<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		style,
		wrap = false,
		lineNumbers = false,
		startLine = 1,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLPreElement>> & {
		wrap?: boolean;
		lineNumbers?: boolean;
		startLine?: number;
	} = $props();
</script>

{#snippet content()}
	<code
		data-slot="code-block-code"
		class="grid min-h-lh min-w-max content-start font-mono text-sm in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
	>
		{@render children?.()}
	</code>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre
	bind:this={ref}
	data-slot="code-block-content"
	data-wrap={wrap || undefined}
	data-numbered={lineNumbers || undefined}
	dir="ltr"
	tabindex={0}
	style="counter-reset: line {startLine - 1};{style ?? ''}"
	class={cn(
		'scrollbar-thin overflow-auto py-4 whitespace-pre',
		'data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap',
		'focus-visible:ring-0 focus-visible:outline-0',
		'group-data-[variant=success]/code-block:scrollbar-thumb-success group-data-[variant=success]/code-block:scrollbar-track-success/20',
		'group-data-[variant=warning]/code-block:scrollbar-thumb-warning group-data-[variant=warning]/code-block:scrollbar-track-warning/20',
		'group-data-[variant=destructive]/code-block:scrollbar-thumb-destructive group-data-[variant=destructive]/code-block:scrollbar-track-destructive/20',
		className
	)}
	{...restProps}>{@render content?.()}</pre>
