<script lang="ts">
	import * as Notification from '../index';

	type Props = { showEmpty?: boolean };
	let { showEmpty = true }: Props = $props();
</script>

<Notification.Provider>
	{#snippet children(notifications)}
		<button
			type="button"
			onclick={() => notifications.info('An update is available.', { source: 'Updates' })}
			>Info</button
		>
		<button type="button" onclick={() => notifications.warning('Another entry.')}
			>Warning</button
		>
		<Notification.List>
			{#snippet item(entry)}
				<span class="uppercase">{entry.status}</span>
				<span>{entry.message}</span>
				<Notification.ItemSource class="custom-source" />
				<Notification.ItemRemove aria-label={`Remove ${entry.message}`}
					>Remove</Notification.ItemRemove
				>
			{/snippet}
		</Notification.List>
		{#if showEmpty}
			<Notification.Empty class="custom-empty" aria-label="Notification empty state"
				>All caught up.</Notification.Empty
			>
		{/if}
	{/snippet}
</Notification.Provider>
