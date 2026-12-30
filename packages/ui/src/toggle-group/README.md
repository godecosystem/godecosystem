# Toggle group

Single- or multiple-selection toggle buttons built on Bits UI and composed with the shared button group.

## Files

- `toggle-group.svelte` - typed selection state and button-group composition.
- `toggle-group-item.svelte` - selectable buttons inheriting group styling and sizing.
- `index.ts` - exports `Root`/`ToggleGroup` and `Item`/`ToggleGroupItem`.
- `toggle-group.stories.svelte` - selection modes, disabled state, variants, sizes, and orientation.
- `test/` - selection and disabled-state tests.

## Usage

```svelte
<script lang="ts">
	import * as ToggleGroup from '@repo/ui/toggle-group';

	let alignment = $state('left');
</script>

<ToggleGroup.Root type="single" bind:value={alignment} aria-label="Alignment" size="sm">
	<ToggleGroup.Item value="left">Left</ToggleGroup.Item>
	<ToggleGroup.Item value="center">Center</ToggleGroup.Item>
	<ToggleGroup.Item value="right">Right</ToggleGroup.Item>
</ToggleGroup.Root>
```

Use a string for `type="single"` and a string array for `type="multiple"`. `variant` and `size` match the shared button options and default to `outline` and `default`; items can override them. Orientation defaults to horizontal. Bits UI supplies selection semantics and keyboard navigation. Label icon-only items, give the group an accessible name, and set `disabled` on the root to disable all items.

For mixed text selections, an item can supply `aria-pressed="mixed"` while its value remains unselected. Omit the override when the selection is uniform so the normal pressed state follows the group value.
