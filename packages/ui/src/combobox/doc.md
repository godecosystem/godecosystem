---
title: 'Combobox'
description: 'A searchable single- or multiple-selection control composed from Popover and Command.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Combobox from '@repo/ui/combobox';

	let fruit = $state('');
</script>

<Combobox.Root type="single" bind:value={fruit}>
	<Combobox.Trigger>
		{#snippet child({ props })}
			<Button {...props}>{fruit || 'Choose a fruit'}</Button>
		{/snippet}
	</Combobox.Trigger>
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

## Props

### Root

| Property        | Type                                                                       | Description                                                      | Default  |
| --------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------- |
| `type`          | `'single' \| 'multiple'`                                                   | Selection mode.                                                  | Required |
| `value`         | `string \| string[]`                                                       | Bindable string in single mode or string array in multiple mode. | —        |
| `open`          | `boolean`                                                                  | Bindable popover state.                                          | —        |
| `onValueChange` | `ComponentProps<typeof import('@repo/ui/combobox').Root>['onValueChange']` | Callbacks for selection and open-state changes.                  | —        |
| `onOpenChange`  | `(open: boolean) => void`                                                  | Callbacks for selection and open-state changes.                  | —        |
| `allowDeselect` | `boolean`                                                                  | Allows clearing a single selection.                              | —        |

### CheckboxItem

| Property        | Type               | Description                           | Default |
| --------------- | ------------------ | ------------------------------------- | ------- |
| `checkboxSide`  | `'start' \| 'end'` | Indicator position.                   | `start` |
| `closeOnSelect` | `boolean`          | Whether selection closes the popover. | `true`  |

### Content

| Property       | Type                                                                         | Description                                  | Default |
| -------------- | ---------------------------------------------------------------------------- | -------------------------------------------- | ------- |
| `commandProps` | `ComponentProps<typeof import('@repo/ui/combobox').Content>['commandProps']` | Command options, including the search label. | —       |
| `portalProps`  | `ComponentProps<typeof import('@repo/ui/combobox').Content>['portalProps']`  | Props for the popover portal.                | —       |

The single-select empty value is `''`. Multiple selections toggle independently. Option values must be unique non-empty strings.

`CheckboxItem` shows a checkmark for selected values. `checkboxSide` is `start` by default and can be set to `end`; `closeOnSelect` defaults to `true` for both modes. Set it to `false` when selecting several items without reopening. Disabled items cannot be selected. `List` exposes the actual selection through `aria-selected` and marks multiple selection with `aria-multiselectable`.

The trigger is a popover button; the search input is the combobox inside the dialog. Give the content an accessible dialog name, pass a search label using `commandProps.label`, and label the list. `commandProps` forwards Command root options such as filtering without replacing the combobox's selected value. Render selected values in the trigger as appropriate to the application. The content supplies the Popover portal; pass positioning and `portalProps` to `Content`. Element parts accept `data-slot` overrides, and parts with DOM elements support bindable `ref`.
