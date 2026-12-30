<script module lang="ts">
	import BellIcon from '@lucide/svelte/icons/bell';
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import * as Notification from './index';
	import type { Notifications } from './index';

	const { Story } = defineMeta({
		title: 'UI/Notification',
		tags: ['autodocs']
	});
</script>

{#snippet demo(notifications: Notifications, custom: boolean)}
	<div class="flex flex-wrap items-center gap-2">
		<Button
			variant="outline"
			onclick={() => notifications.success('Changes saved.', { source: 'Settings' })}
			>Success</Button
		>
		<Button variant="outline" onclick={() => notifications.info('An update is available.')}
			>Info</Button
		>
		<Button
			variant="outline"
			onclick={() => notifications.warning('Review your changes.', { id: 'review' })}
			>Warning</Button
		>
		<Button variant="outline" onclick={() => notifications.error('The operation failed.')}
			>Error</Button
		>
		<Button variant="outline" onclick={() => notifications.remove('review')}
			>Resolve warning</Button
		>

		<Notification.Root>
			<Notification.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="outline"
						aria-label={`Notifications, ${notifications.items.size}`}
					>
						<BellIcon aria-hidden="true" />
						{notifications.items.size}
					</Button>
				{/snippet}
			</Notification.Trigger>
			<Notification.Content role="dialog" aria-label="Notifications" class="w-72">
				{#if custom}
					<Notification.List>
						{#snippet item(entry)}
							<span class="font-semibold uppercase">{entry.status}</span>
							<span>{entry.message}</span>
							<Notification.ItemSource />
							<Notification.ItemRemove
								size="sm"
								variant="ghost"
								aria-label={`Remove ${entry.message}`}
								>Remove</Notification.ItemRemove
							>
						{/snippet}
					</Notification.List>
					<Notification.Empty>All caught up.</Notification.Empty>
				{:else}
					<Notification.List />
					<Notification.Empty />
				{/if}
				<div class="flex justify-end gap-2">
					<Notification.ClearAll variant="outline" size="sm"
						>Clear all</Notification.ClearAll
					>
					<Notification.Close>
						{#snippet child({ props })}
							<Button {...props} variant="outline" size="sm">Close</Button>
						{/snippet}
					</Notification.Close>
				</div>
			</Notification.Content>
		</Notification.Root>
	</div>
{/snippet}

<Story name="Default" asChild>
	<Notification.Provider>
		{#snippet children(notifications)}
			{@render demo(notifications, false)}
		{/snippet}
	</Notification.Provider>
</Story>

<Story name="Custom list" asChild>
	<Notification.Provider>
		{#snippet children(notifications)}
			{@render demo(notifications, true)}
		{/snippet}
	</Notification.Provider>
</Story>

<Story name="Independent providers" asChild>
	<div class="space-y-6">
		<Notification.Provider>
			{#snippet children(notifications)}
				{@render demo(notifications, false)}
			{/snippet}
		</Notification.Provider>
		<Notification.Provider>
			{#snippet children(notifications)}
				{@render demo(notifications, true)}
			{/snippet}
		</Notification.Provider>
	</div>
</Story>

<Story name="Composed items" asChild>
	<Notification.Provider>
		{#snippet children(notifications)}
			<Button
				onclick={() =>
					notifications.warning('Review your changes.', {
						id: 'custom',
						source: 'Settings'
					})}>Add notification</Button
			>
			<ul class="space-y-2 text-sm">
				{#each notifications.items.values() as entry (entry.id)}
					<Notification.Item notification={entry} class="rounded border p-2">
						{#snippet children({ status, message })}
							<strong class="uppercase">{status}</strong>
							<span>{message}</span>
							<Notification.ItemSource />
							<Notification.ItemRemove />
						{/snippet}
					</Notification.Item>
				{/each}
			</ul>
		{/snippet}
	</Notification.Provider>
</Story>
