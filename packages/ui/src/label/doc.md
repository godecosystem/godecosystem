---
title: 'Label'
description: 'An accessible label for a form control, built on Bits UI.'
---

## Usage

```svelte
<script lang="ts">
	import { Input } from '@repo/ui/input';
	import { Label } from '@repo/ui/label';
</script>

<div class="grid gap-2">
	<Label for="name">Name</Label>
	<Input id="name" />
</div>
```

## Props

| Property | Type     | Description                   | Default |
| -------- | -------- | ----------------------------- | ------- |
| `for`    | `string` | ID of the associated control. | —       |

Associate the label with a control using `for` and a matching `id`. Native label props and `class` are forwarded.
