<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let {
		children,
		class: className,
		...restProps
	}: HTMLAttributes<HTMLParagraphElement> = $props();
</script>

<p {...restProps} class={cn('text-muted-foreground leading-8', className)}>
	{@render children?.()}
</p>
