<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getNotifications } from './notification-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLParagraphElement>> = $props();

	const notifications = getNotifications();
</script>

{#if !notifications.items.size}
	<p
		bind:this={ref}
		{...restProps}
		data-slot="notification-empty"
		class={cn('text-muted-foreground text-sm', className)}
	>
		{#if children}
			{@render children()}
		{:else}
			No notifications.
		{/if}
	</p>
{/if}
