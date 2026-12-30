<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Button } from '../button';
	import { getNotifications } from './notification-context.svelte';

	type Props = Omit<ComponentProps<typeof Button>, 'href' | 'onclick'>;
	let { ref = $bindable(null), disabled = false, children, ...restProps }: Props = $props();
	const notifications = getNotifications();
</script>

<Button
	bind:ref
	{...restProps}
	data-slot="notification-clear-all"
	disabled={disabled || notifications.items.size === 0}
	onclick={() => notifications.removeAll()}
>
	{@render children?.()}
</Button>
