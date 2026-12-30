---
title: 'Switch'
description: 'A binary setting control built on Bits UI.'
---

## Usage

```svelte
<script lang="ts">
	import { Switch } from '@repo/ui/switch';

	let enabled = $state(false);
</script>

<Switch bind:checked={enabled} aria-label="Enable notifications" />
```

## Props

| Property          | Type                         | Description                            | Default |
| ----------------- | ---------------------------- | -------------------------------------- | ------- |
| `checked`         | `boolean`                    | Bindable switch state.                 | `false` |
| `disabled`        | `boolean`                    | Prevents interaction.                  | —       |
| `onCheckedChange` | `(checked: boolean) => void` | Called when the checked state changes. | —       |

Provide an accessible name using a visible label, `aria-label`, or `aria-labelledby`. Other props are forwarded to Bits UI.
