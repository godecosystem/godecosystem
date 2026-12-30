<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLAttributes<HTMLModElement> = $props();
</script>

<del {...restProps} class={cn('line-through', className)}>{@render children?.()}</del>
