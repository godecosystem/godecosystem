<script lang="ts">
	import * as Notification from '../index';

	type Props = { name: string };
	let { name }: Props = $props();

	const notifications = Notification.getNotifications();
	let successId: string | undefined;
</script>

<section aria-label={name}>
	<button type="button" onclick={() => (successId = notifications.success(`${name} saved`))}
		>Add success</button
	>
	<button type="button" onclick={() => successId && notifications.remove(successId)}
		>Remove success</button
	>
	<button type="button" onclick={() => notifications.info(`${name} info`)}>Add info</button>
	<button
		type="button"
		onclick={() => notifications.warning(`${name} warning`, { id: 'warning' })}
		>Add warning</button
	>
	<button type="button" onclick={() => notifications.error(`${name} error`)}>Add error</button>
	<button type="button" onclick={() => notifications.remove('warning')}>Remove warning</button>
	<output aria-label="Count">{notifications.items.size}</output>
	<Notification.Root>
		<Notification.Trigger>
			{#snippet child({ props })}
				<button {...props}>Open notifications</button>
			{/snippet}
		</Notification.Trigger>
		<Notification.Content role="dialog" aria-label={`${name} notifications`}>
			<Notification.List />
			<Notification.Empty />
			<Notification.ClearAll>Clear all</Notification.ClearAll>
			<Notification.Close>
				{#snippet child({ props })}
					<button {...props}>Close</button>
				{/snippet}
			</Notification.Close>
		</Notification.Content>
	</Notification.Root>
</section>
