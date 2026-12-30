---
title: 'Toggle Group'
description: 'Single- or multiple-selection toggle buttons built on Bits UI and composed with the shared button group.'
---

## Usage

```svelte
<script lang="ts">
	import * as ToggleGroup from '@repo/ui/toggle-group';

	let alignment = $state('left');
</script>

<ToggleGroup.Root type="single" bind:value={alignment} aria-label="Alignment">
	<ToggleGroup.Item value="left">Left</ToggleGroup.Item>
	<ToggleGroup.Item value="center">Center</ToggleGroup.Item>
	<ToggleGroup.Item value="right">Right</ToggleGroup.Item>
</ToggleGroup.Root>
```

## Props

| Property      | Type                         | Description                                                      | Default      |
| ------------- | ---------------------------- | ---------------------------------------------------------------- | ------------ |
| `type`        | `'single' \| 'multiple'`     | `single` for one selection or `multiple` for several.            | Required     |
| `value`       | `string \| string[]`         | Bindable string in single mode or string array in multiple mode. | —            |
| `orientation` | `'horizontal' \| 'vertical'` | Group orientation.                                               | `horizontal` |
| `variant`     | `ButtonVariant`              | Shared button variant; items can override it.                    | `outline`    |
| `size`        | `ButtonSize`                 | Shared button size; items can override it.                       | `default`    |
| `disabled`    | `boolean`                    | Disables all items.                                              | —            |

Bits UI supplies selection semantics and keyboard navigation. Label icon-only items and give the group an accessible name.

For mixed text selections, an item can supply `aria-pressed="mixed"` while its value remains unselected. Omit the override when the selection is uniform so the normal pressed state follows the group value.
