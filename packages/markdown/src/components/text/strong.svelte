<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<strong {...restProps} class={cn('text-foreground font-semibold', className)}>
	{@render children?.()}
</strong>
