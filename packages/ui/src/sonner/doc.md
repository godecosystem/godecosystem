---
title: 'Sonner'
description: 'Themed toast notifications using Svelte Sonner, with a shared toaster and notification helpers.'
---

## Usage

Mount one toaster in the app layout:

```svelte
<script lang="ts">
	import { Toaster } from '@repo/ui/sonner';
</script>

<Toaster />
```

Trigger notifications from a component or event handler:

```svelte
<script lang="ts">
	import { toast } from '@repo/ui/sonner';
</script>

<button type="button" onclick={() => toast.success('Saved successfully')}> Save </button>
```

## Props

| Property | Type                                                                | Description                  | Default |
| -------- | ------------------------------------------------------------------- | ---------------------------- | ------- |
| `theme`  | `ComponentProps<typeof import('@repo/ui/sonner').Toaster>['theme']` | Svelte Sonner toaster theme. | —       |

`Toaster` also accepts other Svelte Sonner toaster props; its default styles use the app's popover and border theme colors.
