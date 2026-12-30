# Toggle

An independent pressed-state button built on Bits UI and the shared button.

## Files

- `toggle.svelte` - toggle button and pressed-state variants.
- `index.ts` - exports `Toggle`, `Root`, the default component, variants, and types.
- `toggle.stories.svelte` - states, variants, and sizes.
- `test/` - interaction, binding, and disabled-state tests.

## Usage

```svelte
<script lang="ts">
	import { Toggle } from '@repo/ui/toggle';

	let bold = $state(false);
</script>

<Toggle bind:pressed={bold} size="default">Bold</Toggle>
```

`pressed` defaults to `false` and can be bound or observed with `onPressedChange`. `variant` and `size` use the shared button options and default to `outline` and `icon`. Supply an accessible name for icon-only toggles. The component forwards Bits UI toggle props, including `disabled`, and its children snippet receives the current `pressed` state.
