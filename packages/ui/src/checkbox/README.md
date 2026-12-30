# Checkbox Component

A single-file checkbox primitive component for boolean input.

## Files

- `checkbox.svelte`: The main checkbox component with standard HTML checkbox functionality and styling
- `index.ts`: Barrel export for easy importing from the component folder
- `test/checkbox.test.ts`: Checkbox state and interaction tests

## Usage

```svelte
<script lang="ts">
	import { Checkbox } from '@repo/ui/checkbox';

	let accepted = $state(false);
</script>

<label for="terms">Accept the terms</label>
<Checkbox id="terms" bind:checked={accepted} />
```

`checked` and `indeterminate` are bindable. Associate the checkbox with a visible label or provide another accessible name. Additional props are passed to the Bits UI checkbox primitive.
