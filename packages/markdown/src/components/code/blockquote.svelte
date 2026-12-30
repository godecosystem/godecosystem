<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLBlockquoteAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLBlockquoteAttributes = $props();
</script>

<blockquote
	{...restProps}
	class={cn('border-border text-muted-foreground border-l-4 pl-4', className)}
>
	{@render children?.()}
</blockquote>
