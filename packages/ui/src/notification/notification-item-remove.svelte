<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x';
	import type { ComponentProps } from 'svelte';

	import { Button } from '../button';
	import { getNotifications } from './notification-context.svelte';
	import { getNotificationItem } from './notification-item-context.svelte';

	type Props = Omit<ComponentProps<typeof Button>, 'href' | 'onclick'>;
	let {
		ref = $bindable(null),
		variant,
		size,
		'aria-label': label,
		children,
		...restProps
	}: Props = $props();
	const notifications = getNotifications();
	const item = getNotificationItem();
</script>

<Button
	bind:ref
	{...restProps}
	variant={variant ?? (children ? 'default' : 'ghost')}
	size={size ?? (children ? 'default' : 'icon-sm')}
	aria-label={label ?? (children ? undefined : `Remove ${item.getMessage()}`)}
	data-slot="notification-item-remove"
	onclick={() => notifications.remove(item.getId())}
>
	{#if children}
		{@render children()}
	{:else}
		<XIcon aria-hidden="true" />
	{/if}
</Button>
