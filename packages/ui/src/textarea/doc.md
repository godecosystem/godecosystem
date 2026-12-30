---
title: 'Textarea'
description: 'A styled native multiline text input.'
---

## Usage

```svelte
<script lang="ts">
	import { Label } from '@repo/ui/label';
	import { Textarea } from '@repo/ui/textarea';

	let summary = $state('');
</script>

<div class="grid gap-2">
	<Label for="summary">Summary</Label>
	<Textarea id="summary" bind:value={summary} />
</div>
```

## Props

| Property  | Type                              | Description               | Default   |
| --------- | --------------------------------- | ------------------------- | --------- |
| `value`   | `HTMLTextareaAttributes['value']` | Bindable textarea value.  | —         |
| `variant` | `TextareaVariant`                 | Auto-sizing style preset. | `default` |

Native textarea attributes, `class`, and `data-slot` are forwarded. Use `aria-invalid` and an associated description for validation errors.
The `default` variant starts small; `large` starts larger.
