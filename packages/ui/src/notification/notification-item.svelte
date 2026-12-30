<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CircleXIcon from '@lucide/svelte/icons/circle-x';
	import InfoIcon from '@lucide/svelte/icons/info';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import type { Notification } from './notification-context.svelte';
	import { setNotificationItem } from './notification-item-context.svelte';
	import NotificationItemRemove from './notification-item-remove.svelte';
	import NotificationItemSource from './notification-item-source.svelte';

	type Props = Omit<WithElementRef<HTMLAttributes<HTMLLIElement>>, 'children'> & {
		notification: Notification;
		children?: Snippet<[Pick<Notification, 'status' | 'message' | 'source'>]>;
	};

	let {
		ref = $bindable(null),
		notification,
		class: className,
		children,
		...restProps
	}: Props = $props();

	setNotificationItem({
		getId: () => notification.id,
		getMessage: () => notification.message,
		getSource: () => notification.source
	});
</script>

<li
	bind:this={ref}
	{...restProps}
	data-slot="notification-item"
	data-status={notification.status}
	class={cn(
		'bg-background flex items-start gap-1 rounded-md border p-1 shadow [&_svg]:size-4 [&_svg]:shrink-0',
		className
	)}
>
	{#if children}
		{@render children({
			status: notification.status,
			message: notification.message,
			source: notification.source
		})}
	{:else}
		<div class="flex size-7 shrink-0 items-center justify-center">
			{#if notification.status === 'success'}
				<CircleCheckIcon class="text-success" aria-hidden="true" />
			{:else if notification.status === 'info'}
				<InfoIcon class="text-info" aria-hidden="true" />
			{:else if notification.status === 'warning'}
				<TriangleAlertIcon class="text-warning" aria-hidden="true" />
			{:else}
				<CircleXIcon class="text-destructive" aria-hidden="true" />
			{/if}
		</div>
		<div class="flex min-w-0 grow flex-col gap-1 py-1">
			<p class="text-sm">
				<span class="sr-only">{notification.status}: </span>{notification.message}
			</p>
			<NotificationItemSource />
		</div>
		<NotificationItemRemove />
	{/if}
</li>
