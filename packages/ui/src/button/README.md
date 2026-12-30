# Button Component

A single-file button primitive component.

## Files

- `button.svelte`: The main button component with standard HTML button functionality and styling
- `index.ts`: Barrel export for easy importing from the component folder
- `test/button.test.ts`: Button behavior and styling tests

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
</script>

<Button variant="secondary" size="sm" onclick={() => console.log('Saved')}>Save</Button>
<Button href="/settings" variant="outline">Settings</Button>
```

Buttons default to `variant="default"`, `size="default"`, and `type="button"`. Use `type="submit"` for form submission. An `href` renders a link; `disabled` disables the button or removes the link's destination and keyboard focus. Icon-only buttons need an accessible label.
