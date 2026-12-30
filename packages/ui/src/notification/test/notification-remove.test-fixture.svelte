<script lang="ts">
	import * as Notification from '../index';

	let selected = $state('first');
</script>

<Notification.Provider>
	{#snippet children(notifications)}
		<button
			type="button"
			onclick={() => {
				notifications.info('First', { id: 'first' });
				notifications.info('Second', { id: 'second' });
			}}>Add entries</button
		>
		<button type="button" onclick={() => (selected = 'second')}>Select second</button>
		<output aria-label="Remaining">{[...notifications.items.keys()].join(',')}</output>
		<ul>
			<Notification.Item notification={{ id: selected, status: 'info', message: selected }}>
				{#snippet children({ message })}
					<span>{message}</span>
					<Notification.ItemRemove>Remove selected</Notification.ItemRemove>
				{/snippet}
			</Notification.Item>
		</ul>
	{/snippet}
</Notification.Provider>
