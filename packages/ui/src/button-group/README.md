# Button Group Component

Groups multiple buttons together as a single unit.

## Files

- `button-group.svelte`: Container that joins its children and provides `variant`/`size` context
- `button-group-item.svelte`: `Button` with `data-slot="button-group-item"` that inherits the group `variant`/`size`
- `button-group-context.ts`: Shared `variant`/`size` context used by group items
- `index.ts`: Barrel export for the group, item, variants, and context helpers
- `test/button-group.test.ts` and `test/button-group.test-fixture.svelte`: Group context and item override tests

## Usage

```svelte
<script lang="ts">
	import { ButtonGroup, ButtonGroupItem } from '@repo/ui/button-group';
</script>

<ButtonGroup variant="outline" size="sm" aria-label="Document actions">
	<ButtonGroupItem>Save</ButtonGroupItem>
	<ButtonGroupItem>Export</ButtonGroupItem>
	<ButtonGroupItem variant="default">Publish</ButtonGroupItem>
</ButtonGroup>
```

`orientation` accepts `horizontal` (default) or `vertical`. `variant` (default `outline`) and `size` (default `default`) are shared with `ButtonGroupItem` children through context; an item's own `variant`/`size` overrides the group. Plain `Button` children are still joined visually but do not read the group context. The group accepts standard div attributes, `class`, a bindable `ref`, and children. Give it an accessible label; label icon-only buttons separately.

Grouping does not add selection state or toolbar-style roving focus.
