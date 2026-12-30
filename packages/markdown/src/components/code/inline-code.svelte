<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<code
	{...restProps}
	class={cn(
		'bg-muted text-foreground rounded-sm border px-1 py-0.5 font-mono text-sm shadow-xs',
		className
	)}
>
	{@render children?.()}
</code>
