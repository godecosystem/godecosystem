# Notification

Composable, provider-scoped persistent notifications. Each provider owns an independent notification list; this component does not display temporary Sonner toasts or require a bell icon.

## Files

- `notification-context.svelte.ts`: Typed state, operations and context getter.
- `notification-provider.svelte`: Creates a separate state instance for each provider.
- `notification-list.svelte`: Renders notification entries.
- `notification-empty.svelte`: Optionally displays content when the provider has no notifications.
- `notification-item.svelte`: Renders an individual entry with default or custom content.
- `notification-item-context.svelte.ts`: Provides the current item to its descendants.
- `notification-item-remove.svelte`: Removes an individual entry.
- `notification-item-source.svelte`: Displays the enclosing item's optional source.
- `notification-clear-all.svelte`: Removes all visible notifications.
- `notification-root.svelte`, `notification-trigger.svelte`, `notification-content.svelte`, `notification-close.svelte`: Composable popover wrappers.
- `index.ts`: Public exports.
- `notification.stories.svelte`: Interactive examples.
- `test/`: Behavior and isolation tests.

## Usage

Mount `Provider` above both the notification display and the components that create notifications. The popover parts accept the same props and child snippets as `@repo/ui/popover`.

```svelte
<script lang="ts">
	import * as Notification from '@repo/ui/notification';
</script>

<Notification.Provider>
	<Notification.Root>
		<Notification.Trigger>Notifications</Notification.Trigger>
		<Notification.Content role="dialog" aria-label="Notifications">
			<Notification.List />
			<Notification.Empty />
			<Notification.ClearAll>Clear all</Notification.ClearAll>
			<Notification.Close>Close</Notification.Close>
		</Notification.Content>
	</Notification.Root>
</Notification.Provider>
```

In a descendant component, call `getNotifications()` during initialization and retain the result for event handlers and async work:

```svelte
<script lang="ts">
	import { getNotifications } from '@repo/ui/notification';

	const notification = getNotifications();
</script>

<button type="button" onclick={() => notification.info('An update is available.')}> Notify </button>
```

Use `success`, `info`, `warning`, or `error` to add an entry; each returns its ID. Pass `{ id }` to update a keyed entry and `{ source: 'Settings' }` to identify where it originated. `items` is a reactive read-only map in insertion order. `remove(id)` removes one entry and `removeAll()` removes every entry. Adding the same ID again creates a visible entry. Unkeyed entries receive a generated ID.

`List` accepts an `item` snippet to replace its default entry content and renders nothing when there are no entries. Compose `Empty` separately inside the same provider when an empty state is desired; it renders only when there are no notifications, defaults to “No notifications.”, and accepts paragraph attributes and optional children for custom content. Each entry is wrapped in `Item`, which can also be used independently inside a `Provider` with a `notification` prop and an optional `children` snippet receiving `{ status, message, source }`. The default item includes its source and a remove button; `ItemRemove` inside custom item content removes its enclosing item automatically. `ItemSource` reads its enclosing item's source and renders nothing when it is missing or empty; it accepts span attributes and optional children to customize the label. `ClearAll` removes every visible entry and is disabled when the list is empty. Both controls accept button props. `Root`, `Trigger`, `Content`, and `Close` wrap the shared popover components with notification-specific data slots; callers should supply an accessible name for the content and trigger.

```svelte
<Notification.List>
	{#snippet item(entry)}
		<span>{entry.message}</span>
		<Notification.ItemSource />
		<Notification.ItemRemove>Remove</Notification.ItemRemove>
	{/snippet}
</Notification.List>
<Notification.Empty>All caught up.</Notification.Empty>
```

For fully custom lists, compose `Item` directly inside a list:

```svelte
<Notification.Provider>
	<ul>
		<Notification.Item
			notification={{ id: 'status', status: 'info', message: 'Update available.' }}
		>
			{#snippet children({ status, message })}
				<strong>{status}</strong>
				<span>{message}</span>
				<Notification.ItemRemove>Remove</Notification.ItemRemove>
			{/snippet}
		</Notification.Item>
	</ul>
</Notification.Provider>
```

Provider state belongs to that component tree, not the module, so separate providers and server renders do not share entries. The provider and popover root render no wrapper element; the provider's child snippet optionally receives the notification instance. Provider state is not persisted across server rendering and hydration; create notifications from client interactions or explicitly arrange matching initial data. Pass the captured instance to non-component helpers, rather than calling the context getter outside component initialization.
