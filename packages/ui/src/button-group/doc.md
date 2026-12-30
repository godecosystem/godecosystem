---
title: 'Button Group'
description: 'Groups multiple buttons together as a single unit.'
---

## Usage

```svelte
<script lang="ts">
	import * as ButtonGroup from '@repo/ui/button-group';
</script>

<ButtonGroup.Root aria-label="Document actions">
	<ButtonGroup.Item>Save</ButtonGroup.Item>
	<ButtonGroup.Item>Export</ButtonGroup.Item>
	<ButtonGroup.Item>Publish</ButtonGroup.Item>
</ButtonGroup.Root>
```

## Props

| Property      | Type                         | Description                                     | Default      |
| ------------- | ---------------------------- | ----------------------------------------------- | ------------ |
| `orientation` | `'horizontal' \| 'vertical'` | Arrange buttons horizontally or vertically.     | `horizontal` |
| `variant`     | `ButtonVariant`              | Shared button variant; an item can override it. | `outline`    |
| `size`        | `ButtonSize`                 | Shared button size; an item can override it.    | `default`    |

Plain `Button` children are still joined visually but do not read the group context. The group accepts standard div attributes, `class`, a bindable `ref`, and children. Give it an accessible label; label icon-only buttons separately.

Grouping does not add selection state or toolbar-style roving focus.
