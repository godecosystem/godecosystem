---
title: 'Input Group'
description: 'A composable container for a text input or textarea with contextual addons.'
---

## Usage

```svelte
<script lang="ts">
	import * as InputGroup from '@repo/ui/input-group';

	let website = $state('');
</script>

<InputGroup.Root>
	<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
	<InputGroup.Input aria-label="Website" bind:value={website} />
	<InputGroup.Addon align="inline-end"
		><InputGroup.Button>Check</InputGroup.Button></InputGroup.Addon
	>
</InputGroup.Root>
```

## Props

### Addon

| Property | Type                                                             | Description                      | Default        |
| -------- | ---------------------------------------------------------------- | -------------------------------- | -------------- |
| `align`  | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | Position within the input group. | `inline-start` |

### Input

| Property | Type                           | Description             | Default |
| -------- | ------------------------------ | ----------------------- | ------- |
| `value`  | `HTMLInputAttributes['value']` | Bindable control value. | —       |

### Textarea

| Property | Type                              | Description             | Default |
| -------- | --------------------------------- | ----------------------- | ------- |
| `value`  | `HTMLTextareaAttributes['value']` | Bindable control value. | —       |

### Button

| Property | Type                              | Description         | Default  |
| -------- | --------------------------------- | ------------------- | -------- |
| `type`   | `'button' \| 'submit' \| 'reset'` | Native button type. | `button` |

Clicking noninteractive addon content focuses the input or textarea. Controls also support a bindable `ref`. Label every input independently and provide accessible names for icon-only buttons.
