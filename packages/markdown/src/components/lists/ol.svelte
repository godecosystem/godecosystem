<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLOlAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLOlAttributes = $props();
</script>

<ol {...restProps} class={cn('my-4 list-decimal space-y-2 pl-6', className)}>
	{@render children?.()}
</ol>
