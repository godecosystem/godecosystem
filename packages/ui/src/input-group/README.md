# Input Group

A composable container for a text input or textarea with contextual addons.

## Files

- `input-group.svelte` - styled group container.
- `input-group-input.svelte`, `input-group-textarea.svelte` - bindable controls.
- `input-group-addon.svelte`, `input-group-text.svelte`, `input-group-button.svelte` - addon content and actions.
- `index.ts` - exports the parts and addon variants.
- `input-group.stories.svelte` - addon positions, controls, and states.
- `test/` - interaction tests.

## Usage

```svelte
<script lang="ts">
	import * as InputGroup from '@repo/ui/input-group';

	let website = $state('');
</script>

<InputGroup.Root>
	<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
	<InputGroup.Input aria-label="Website" bind:value={website} />
	<InputGroup.Addon align="inline-end"
		><InputGroup.Button>Check</InputGroup.Button></InputGroup.Addon
	>
</InputGroup.Root>
```

Addons support `inline-start` (default), `inline-end`, `block-start`, and `block-end`. Clicking noninteractive addon content focuses the input or textarea. Controls support bindable `value` and `ref`; buttons default to `type="button"`. Label every input independently and provide accessible names for icon-only buttons.
