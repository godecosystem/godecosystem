<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<em {...restProps} class={cn('italic', className)}>{@render children?.()}</em>
