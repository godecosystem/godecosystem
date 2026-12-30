---
title: 'Toggle'
description: 'An independent pressed-state button built on Bits UI and the shared button.'
---

## Usage

```svelte
<script lang="ts">
	import { Toggle } from '@repo/ui/toggle';

	let bold = $state(false);
</script>

<Toggle bind:pressed={bold}>Bold</Toggle>
```

## Props

| Property          | Type                         | Description                            | Default   |
| ----------------- | ---------------------------- | -------------------------------------- | --------- |
| `pressed`         | `boolean`                    | Bindable pressed state.                | `false`   |
| `onPressedChange` | `(pressed: boolean) => void` | Called when the pressed state changes. | —         |
| `variant`         | `ButtonVariant`              | Shared button variant.                 | `outline` |
| `size`            | `ButtonSize`                 | Shared button size.                    | `icon`    |
| `disabled`        | `boolean`                    | Prevents interaction.                  | —         |

Supply an accessible name for icon-only toggles. Other Bits UI toggle props are forwarded, and the children snippet receives the current `pressed` state.
