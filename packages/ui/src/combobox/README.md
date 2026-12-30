# Combobox

A searchable single- or multiple-selection control composed from Popover and Command.

## Files

- `combobox.svelte`, `combobox-context.svelte.ts` - popover state and selection context.
- `combobox-trigger.svelte`, `combobox-content.svelte` - popover trigger and content containing a command root.
- `combobox-input.svelte`, `combobox-list.svelte`, `combobox-empty.svelte`, `combobox-loading.svelte` - search, results, and status.
- `combobox-group.svelte`, `combobox-checkbox-item.svelte` - option groups and selection indicators.
- `index.ts` - public exports.
- `combobox.stories.svelte` - single, multiple, disabled, and loading examples.
- `test/`, `combobox.type-test.ts` - interaction and prop type checks.

## Usage

```svelte
<script lang="ts">
	import * as Combobox from '@repo/ui/combobox';

	let fruit = $state('');
</script>

<Combobox.Root type="single" bind:value={fruit}>
	<Combobox.Trigger>{fruit || 'Choose a fruit'}</Combobox.Trigger>
	<Combobox.Content
		role="dialog"
		aria-label="Fruit choices"
		commandProps={{ label: 'Search fruit' }}
	>
		<Combobox.Input placeholder="Search..." />
		<Combobox.List aria-label="Fruit options">
			<Combobox.Empty>No fruit found.</Combobox.Empty>
			<Combobox.Group heading="Fruit">
				<Combobox.CheckboxItem value="Apple">Apple</Combobox.CheckboxItem>
				<Combobox.CheckboxItem value="Pear">Pear</Combobox.CheckboxItem>
			</Combobox.Group>
		</Combobox.List>
	</Combobox.Content>
</Combobox.Root>
```

`Root` requires `type="single"` with a string value or `type="multiple"` with a string array. `value` and `open` are bindable; `onValueChange` and `onOpenChange` report changes. The single-select empty value is `''`; `allowDeselect` enables clearing a selected single option. Multiple selections toggle independently. Option values must be unique non-empty strings.

`CheckboxItem` shows a checkmark for selected values. `checkboxSide` is `start` by default and can be set to `end`; `closeOnSelect` defaults to `true` for both modes. Set it to `false` when selecting several items without reopening. Disabled items cannot be selected. `List` exposes the actual selection through `aria-selected` and marks multiple selection with `aria-multiselectable`.

The trigger is a popover button; the search input is the combobox inside the dialog. Give the content an accessible dialog name, pass a search label using `commandProps.label`, and label the list. `commandProps` forwards Command root options such as filtering without replacing the combobox's selected value. Render selected values in the trigger as appropriate to the application. The content supplies the Popover portal; pass positioning and `portalProps` to `Content`. Element parts accept `data-slot` overrides, and parts with DOM elements support bindable `ref`.
