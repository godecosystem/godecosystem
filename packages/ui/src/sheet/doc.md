---
title: 'Sheet'
description: "A side-positioned modal panel built on Bits UI's dialog primitives."
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Sheet from '@repo/ui/sheet';
	import { Dialog } from 'bits-ui';
</script>

<Sheet.Root>
	<Sheet.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open settings</Button>
		{/snippet}
	</Sheet.Trigger>
	<Sheet.Content>
		<Dialog.Title>Settings</Dialog.Title>
		<Dialog.Description>Manage your preferences.</Dialog.Description>
		<Sheet.Close />
	</Sheet.Content>
</Sheet.Root>
```

## Props

### Root

| Property | Type      | Description           | Default |
| -------- | --------- | --------------------- | ------- |
| `open`   | `boolean` | Bindable sheet state. | —       |

### Content

| Property      | Type                                                                     | Description                                            | Default |
| ------------- | ------------------------------------------------------------------------ | ------------------------------------------------------ | ------- |
| `side`        | `'top' \| 'right' \| 'bottom' \| 'left'`                                 | Panel edge.                                            | `right` |
| `portalProps` | `ComponentProps<typeof import('@repo/ui/sheet').Content>['portalProps']` | Props for the portal containing the overlay and panel. | —       |

Give each sheet an accessible title and description using Bits UI's dialog title and description primitives. Other props are forwarded to the corresponding Bits UI primitives. Use `Sheet.Close` for explicit close actions.
