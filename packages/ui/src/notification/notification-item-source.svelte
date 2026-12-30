<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getNotificationItem } from './notification-item-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> = $props();

	const item = getNotificationItem();
	const source = $derived(item.getSource());
</script>

{#if source}
	<span
		bind:this={ref}
		{...restProps}
		data-slot="notification-item-source"
		class={cn('text-muted-foreground text-xs', className)}
	>
		{#if children}
			{@render children()}
		{:else}
			Source: {source}
		{/if}
	</span>
{/if}
