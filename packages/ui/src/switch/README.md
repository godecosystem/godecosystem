# Switch

A binary setting control built on Bits UI.

## Files

- `switch.svelte` - switch and thumb with bindable `checked` and `ref`.
- `index.ts` - exports `Switch` and the default component.
- `switch.stories.svelte` - unchecked, checked, and disabled states.
- `test/` - interaction tests.

## Usage

```svelte
<script lang="ts">
	import { Switch } from '@repo/ui/switch';

	let enabled = $state(false);
</script>

<Switch bind:checked={enabled} aria-label="Enable notifications" />
```

Provide an accessible name using a visible label, `aria-label`, or `aria-labelledby`. The component forwards Bits UI switch props, including `disabled` and `onCheckedChange`.
