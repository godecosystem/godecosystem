<script lang="ts">
	import type { Snippet } from 'svelte';

	import { type Notifications, setNotifications } from './notification-context.svelte';

	type Props = { children?: Snippet<[Notifications]> };
	let { children }: Props = $props();

	const notifications = setNotifications();
</script>

{@render children?.(notifications)}
