# Sonner

Themed toast notifications using Svelte Sonner, with a shared toaster and notification helpers.

## Files

- `sonner.svelte`: The themed toaster and notification icons
- `index.ts`: Barrel exports for `Toaster` and `toast`
- `test/sonner.test.ts`: Notification and theme tests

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

`Toaster` accepts Svelte Sonner toaster props, including `theme`; its default styles use the app's popover and border theme colors.
