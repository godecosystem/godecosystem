<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLAttributes<HTMLUListElement> = $props();
</script>

<ul {...restProps} class={cn('my-4 list-disc space-y-2 pl-6', className)}>
	{@render children?.()}
</ul>
