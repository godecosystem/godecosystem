---
title: 'Checkbox'
description: 'Select or clear an option.'
---

## Usage

```svelte
<script lang="ts">
	import { Checkbox } from '@repo/ui/checkbox';
	import { Label } from '@repo/ui/label';

	let accepted = $state(false);
</script>

<div class="flex items-center gap-2">
	<Checkbox id="terms" bind:checked={accepted} />
	<Label for="terms">Accept the terms</Label>
</div>
```

## Props

| Property        | Type      | Description                   | Default |
| --------------- | --------- | ----------------------------- | ------- |
| `checked`       | `boolean` | Bindable checked state.       | `false` |
| `indeterminate` | `boolean` | Bindable indeterminate state. | `false` |

Associate the checkbox with a visible label or provide another accessible name. Additional props are passed to the Bits UI checkbox primitive.
