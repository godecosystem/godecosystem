<script lang="ts">
	import { untrack } from 'svelte';

	import { getNotifications } from '../notification-context.svelte';

	type Props = { message: string };
	let { message }: Props = $props();
	const notifications = getNotifications();
	const initialMessage = untrack(() => message);
	notifications.info(initialMessage, { id: initialMessage });
</script>

<p>
	{notifications.items.size}: {[...notifications.items.values()]
		.map((item) => item.message)
		.join(', ')}
</p>
