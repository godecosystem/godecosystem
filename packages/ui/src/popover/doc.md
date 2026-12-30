---
title: 'Popover'
description: 'A composable anchored panel built on Bits UI for contextual information and small forms.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Popover from '@repo/ui/popover';
</script>

<Popover.Root>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open details</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content role="dialog" aria-label="Details">
		<Popover.Title>Details</Popover.Title>
		<Popover.Description>Contextual information.</Popover.Description>
		<Popover.Close>
			{#snippet child({ props })}
				<Button {...props}>Close</Button>
			{/snippet}
		</Popover.Close>
	</Popover.Content>
</Popover.Root>
```

## Props

### Root

| Property | Type      | Description             | Default |
| -------- | --------- | ----------------------- | ------- |
| `open`   | `boolean` | Bindable popover state. | —       |

### Content

| Property           | Type                                                                       | Description                          | Default  |
| ------------------ | -------------------------------------------------------------------------- | ------------------------------------ | -------- |
| `sideOffset`       | `number`                                                                   | Distance from the trigger.           | `4`      |
| `collisionPadding` | `number \| Partial<Record<Side, number>>`                                  | Space kept from viewport boundaries. | `12`     |
| `align`            | `'start' \| 'center' \| 'end'`                                             | Alignment relative to the trigger.   | `center` |
| `portalProps`      | `ComponentProps<typeof import('@repo/ui/popover').Content>['portalProps']` | Props for the portal.                | —        |

For dialog-like panels, supply a dialog role and an accessible name; `Title` and `Description` are styled divs and must be associated explicitly when used for naming. Use child snippets to compose triggers with other buttons without nesting buttons.
