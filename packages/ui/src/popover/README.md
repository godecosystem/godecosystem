# Popover

A composable anchored panel built on Bits UI for contextual information and small forms.

## Files

- `popover.svelte`, `popover-trigger.svelte`, `popover-close.svelte` - state and controls.
- `popover-content.svelte`, `popover-portal.svelte` - positioned content and portal.
- `popover-header.svelte`, `popover-title.svelte`, `popover-description.svelte` - styled content parts.
- `index.ts` - exports the parts.
- `popover.stories.svelte` - positioning and form examples.
- `test/` - interaction tests.

## Usage

```svelte
<script lang="ts">
	import * as Popover from '@repo/ui/popover';
</script>

<Popover.Root>
	<Popover.Trigger>Open details</Popover.Trigger>
	<Popover.Content role="dialog" aria-label="Details">
		<Popover.Title>Details</Popover.Title>
		<Popover.Description>Contextual information.</Popover.Description>
		<Popover.Close>Close</Popover.Close>
	</Popover.Content>
</Popover.Root>
```

`Root` supports `bind:open`. `Content` provides its own portal, defaults to `sideOffset={4}`, `collisionPadding={8}`, and `align="center"`, and accepts `portalProps`. For dialog-like panels, supply a dialog role and an accessible name; `Title` and `Description` are styled divs and must be associated explicitly when used for naming. Use child snippets to compose triggers with other buttons without nesting buttons.
