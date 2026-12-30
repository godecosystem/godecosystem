<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLLiAttributes } from 'svelte/elements';
	let { children, class: className, ...restProps }: HTMLLiAttributes = $props();
</script>

<li
	{...restProps}
	class={cn('pl-2 [&.task-list-item]:-ml-6 [&.task-list-item]:list-none', className)}
>
	{@render children?.()}
</li>
