<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getNotifications, type Notification } from './notification-context.svelte';
	import NotificationItem from './notification-item.svelte';

	type Props = Omit<WithElementRef<HTMLAttributes<HTMLUListElement>>, 'children'> & {
		item?: Snippet<[Notification]>;
	};

	let { ref = $bindable(null), class: className, item, ...restProps }: Props = $props();
	const notifications = getNotifications();
</script>

{#if notifications.items.size}
	<ul
		bind:this={ref}
		{...restProps}
		data-slot="notification-list"
		class={cn('space-y-2', className)}
	>
		{#each notifications.items.values() as notification (notification.id)}
			{#if item}
				<NotificationItem {notification}>
					{@render item(notification)}
				</NotificationItem>
			{:else}
				<NotificationItem {notification} />
			{/if}
		{/each}
	</ul>
{/if}
