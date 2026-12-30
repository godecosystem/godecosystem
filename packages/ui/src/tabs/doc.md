---
title: 'Tabs'
description: 'Accessible tabbed panels built on Bits UI, with an optional decorative indicator.'
---

## Usage

```svelte
<script lang="ts">
	import * as Tabs from '@repo/ui/tabs';

	let value = $state('blocks');
</script>

<Tabs.Root bind:value>
	<Tabs.List aria-label="Editor options">
		<Tabs.Trigger value="blocks">Blocks</Tabs.Trigger>
		<Tabs.Trigger value="properties">Properties</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="blocks">Available blocks</Tabs.Content>
	<Tabs.Content value="properties">Selected block properties</Tabs.Content>
</Tabs.Root>
```

## Props

### Root

| Property         | Type                      | Description                                             | Default  |
| ---------------- | ------------------------- | ------------------------------------------------------- | -------- |
| `value`          | `string`                  | Bindable selected tab value.                            | `''`     |
| `activationMode` | `'manual' \| 'automatic'` | Use `automatic` to select a tab when it receives focus. | `manual` |

### List

| Property        | Type      | Description                                | Default |
| --------------- | --------- | ------------------------------------------ | ------- |
| `showIndicator` | `boolean` | Shows the decorative active-tab indicator. | `false` |

### Trigger

| Property | Type     | Description                                       | Default  |
| -------- | -------- | ------------------------------------------------- | -------- |
| `value`  | `string` | Matching value connecting a trigger to its panel. | Required |

### Content

| Property | Type     | Description                                       | Default  |
| -------- | -------- | ------------------------------------------------- | -------- |
| `value`  | `string` | Matching value connecting a trigger to its panel. | Required |

Arrow keys move focus between triggers. Manual activation requires Enter or Space to select the focused tab. Each trigger and content panel must have matching values. Inactive panels retain their DOM and input state but are hidden.

`List` accepts `showIndicator`, which defaults to `false`. For a custom indicator, omit that option and compose `Tabs.Indicator` manually; it accepts native div attributes and `class` overrides. The indicator is decorative, not a content panel. Where CSS anchors are unavailable, it stays hidden and active-trigger styling remains visible.
