---
title: 'Alert Dialog'
description: 'Ask for confirmation before an action.'
---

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
			<Button {...props}>Delete item</Button>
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

## Props

### Root

| Property | Type      | Description            | Default |
| -------- | --------- | ---------------------- | ------- |
| `open`   | `boolean` | Bindable dialog state. | —       |

### Content

| Property      | Type                                                                            | Description                                                 | Default |
| ------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------- |
| `portalProps` | `ComponentProps<typeof import('@repo/ui/alert-dialog').Content>['portalProps']` | Props for the portal that contains the overlay and content. | —       |

### Action

| Property  | Type            | Description               | Default   |
| --------- | --------------- | ------------------------- | --------- |
| `variant` | `ButtonVariant` | Shared button appearance. | `default` |
| `size`    | `ButtonSize`    | Button size.              | `default` |

### Cancel

| Property  | Type            | Description               | Default   |
| --------- | --------------- | ------------------------- | --------- |
| `variant` | `ButtonVariant` | Shared button appearance. | `outline` |
| `size`    | `ButtonSize`    | Button size.              | `default` |

`Cancel` closes the dialog; `Action` leaves it open so the consumer can close it after the operation succeeds. Bits UI provides alert-dialog semantics and focus management.

When `Footer` immediately follows `Header` without a body, its top border is removed so the sections share one divider. A standalone `Header` or `Footer` has no divider.
