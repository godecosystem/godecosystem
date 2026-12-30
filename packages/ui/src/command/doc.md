---
title: 'Command'
description: 'Search a list of actions or navigation links.'
---

## Usage

Command is not a form select.

```svelte
<script lang="ts">
	import * as Command from '@repo/ui/command';
</script>

<Command.Root label="Actions">
	<Command.Input aria-label="Search actions" placeholder="Search..." />
	<Command.List>
		<Command.Empty>No matching actions.</Command.Empty>
		<Command.Group heading="Documents">
			<Command.Item value="new" onSelect={() => console.log('New')}>New document</Command.Item
			>
		</Command.Group>
	</Command.List>
</Command.Root>
```

## Props

### Root

| Property | Type                                                            | Description                             | Default |
| -------- | --------------------------------------------------------------- | --------------------------------------- | ------- |
| `label`  | `string`                                                        | Accessible name for the search control. | —       |
| `value`  | `string`                                                        | Bindable highlighted command.           | —       |
| `api`    | `ComponentProps<typeof import('@repo/ui/command').Root>['api']` | Bindable underlying Bits UI API.        | —       |

### Input

| Property | Type     | Description           | Default |
| -------- | -------- | --------------------- | ------- |
| `value`  | `string` | Bindable search text. | —       |

### Loading

| Property   | Type      | Description                             | Default |
| ---------- | --------- | --------------------------------------- | ------- |
| `children` | `Snippet` | Replaces the default “Loading...” text. | —       |

Filtering is enabled by default and can be customized using the root's Bits UI props. Give groups unique `value` props when headings repeat.

`Loading` defaults to "Loading..." with `py-6 text-center` styling. Provide children to replace the text, or pass `class` to extend or override the styling.
