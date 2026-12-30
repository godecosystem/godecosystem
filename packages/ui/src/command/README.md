# Command

A searchable command list built on Bits UI. Use it for actions and navigation; it is not a form select.

## Files

- `command.svelte` - command root, selected value, and optional imperative API.
- `command-input.svelte` - search input.
- `command-list.svelte`, `command-empty.svelte`, `command-loading.svelte` - results and status.
- `command-group.svelte`, `command-separator.svelte` - result organization.
- `command-item.svelte`, `command-link-item.svelte`, `command-shortcut.svelte` - actions, links, and shortcut labels.
- `index.ts` - exports the parts.
- `command.stories.svelte` - searchable, disabled, link, and loading examples.
- `test/` - filtering and selection tests.

## Usage

```svelte
<script lang="ts">
	import * as Command from '@repo/ui/command';
</script>

<Command.Root label="Actions">
	<Command.Input aria-label="Search actions" placeholder="Search..." />
	<Command.List>
		<Command.Empty>No matching actions.</Command.Empty>
		<Command.Group heading="Documents">
			<Command.Item value="new" onSelect={() => console.log('New')}>New document</Command.Item
			>
		</Command.Group>
	</Command.List>
</Command.Root>
```

Set the root's `label` to name the search control. `Root` supports `bind:value` for the highlighted command and `bind:api` for the underlying Bits UI API; `Input` supports `bind:value` for the search text. Filtering is enabled by default and can be customized using the root's Bits UI props. Give groups unique `value` props when headings repeat.

`Loading` defaults to "Loading..." with `py-6 text-center` styling. Provide children to replace the text, or pass `class` to extend or override the styling.
