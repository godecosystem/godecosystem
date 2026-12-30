# Alert dialog

An accessible modal confirmation dialog built on Bits UI primitives for actions that require a response.

## Files

- `alert-dialog-trigger.svelte`: Element that opens the alert dialog.
- `alert-dialog-overlay.svelte`: Animated backdrop behind the dialog.
- `alert-dialog-content.svelte`: Portaled panel that renders the overlay and dialog content.
- `alert-dialog-title.svelte` and `alert-dialog-description.svelte`: Accessible title and description.
- `alert-dialog-header.svelte`, `alert-dialog-body.svelte`, and `alert-dialog-footer.svelte`: Layout sections for dialog content.
- `alert-dialog-action.svelte` and `alert-dialog-cancel.svelte`: Confirmation and cancellation buttons.
- `alert-dialog.stories.svelte`: Storybook examples of confirmation dialogs.
- `index.ts`: Public barrel for the components and Bits UI root and portal primitives.

## Usage

Compose a `Root` with a trigger and content. Include a title and description to explain the decision, and use `Action` and `Cancel` for the available responses.

```svelte
<script lang="ts">
	import * as AlertDialog from '@repo/ui/alert-dialog';
	import { Button } from '@repo/ui/button';

	let open = $state(false);

	function deleteItem() {
		// Delete the item.
		open = false;
	}
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Delete item</Button>
		{/snippet}
	</AlertDialog.Trigger>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete item?</AlertDialog.Title>
			<AlertDialog.Description>This action cannot be undone.</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Body>Confirm that you want to delete this item.</AlertDialog.Body>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action variant="destructive" onclick={deleteItem}
				>Delete</AlertDialog.Action
			>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
```

`Content` renders a portal and overlay; pass `portalProps` to configure the portal. The root supports controlled state with `bind:open`. `Cancel` closes the dialog; `Action` leaves it open so the consumer can close it after the operation succeeds. Both accept button `variant` and `size` props. Their defaults are `default` variant and size for `Action`, and `outline` variant and `default` size for `Cancel`. Bits UI provides alert-dialog semantics and focus management.

When `Footer` immediately follows `Header` without a body, its top border is removed so the sections share one divider. A standalone `Header` or `Footer` has no divider.
