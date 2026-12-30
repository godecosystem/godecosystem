# Input

Text, file, number, password, and search input components with consistent styling, size variants, and accessible focus states.

## Usage

Import the input variants from `@repo/ui/input`. `Input` supports native input attributes and a bindable `value`; `InputNumber` adds step buttons, `InputPassword` adds a visibility toggle, and `InputSearch` adds a search icon and clear control.

```svelte
<script lang="ts">
	import { Input, InputNumber, InputPassword, InputSearch } from '@repo/ui/input';
	import { TooltipProvider } from '@repo/ui/tooltip';

	let name = $state('');
	let password = $state('');
	let query = $state('');
	let quantity = $state<number | undefined>(1);
</script>

<TooltipProvider>
	<Input aria-label="Name" bind:value={name} placeholder="Name" />
	<InputNumber aria-label="Quantity" bind:value={quantity} min={0} max={10} />
	<InputPassword aria-label="Password" bind:value={password} />
	<InputSearch aria-label="Search" bind:value={query} />
</TooltipProvider>
```

`Input` defaults to size `default`; it also supports `sm` and `lg`. Set `type="file"` to use the file-specific binding. `InputPassword` defaults to a hidden password and toggle; set `canHide={false}` to omit the toggle or bind `visible` to control it. `InputPassword` and `InputSearch` use tooltips for their controls, so wrap the app or these inputs in `TooltipProvider` from `@repo/ui/tooltip`.

`InputNumber` retains native number input attributes, keyboard interaction, validation, and numeric binding. The step buttons are excluded from the tab order; holding one repeats its action until released. Set `increaseLabel` and `decreaseLabel` to identify the field when multiple controls are present. An optional `start` snippet supplies a leading addon; `wrapperClass` styles the group. When `step="any"`, the buttons use `stepAmount` (default `1`) while the input retains unrestricted step validation.

## Files

- `input.svelte`: Native input component supporting standard and file input attributes.
- `input-number.svelte`: Number input with increment and decrement controls.
- `input-password.svelte`: Password field with an optional show/hide control.
- `input-search.svelte`: Search field with an icon and clear button.
- `input.stories.svelte`: Storybook examples for sizes, states, and input variants.
- `index.ts`: Public barrel for the input variants and size types.
