---
title: 'Input'
description: 'Collect text, numbers, passwords, files, or search queries.'
---

## Usage

Import the input variants from `@repo/ui/input`. `Input` supports native input attributes and a bindable `value`; `InputNumber` adds step buttons, `InputPassword` adds a visibility toggle, and `InputSearch` adds a search icon and clear control.

```svelte
<script lang="ts">
	import * as Input from '@repo/ui/input';
	import { TooltipProvider } from '@repo/ui/tooltip';

	let name = $state('');
	let password = $state('');
	let query = $state('');
	let quantity = $state<number | undefined>(1);
</script>

<TooltipProvider>
	<Input.Root aria-label="Name" bind:value={name} placeholder="Name" />
	<Input.NumberInput aria-label="Quantity" bind:value={quantity} min={0} max={10} />
	<Input.Password aria-label="Password" bind:value={password} />
	<Input.Search aria-label="Search" bind:value={query} />
</TooltipProvider>
```

## Props

### Input

| Property | Type                           | Description                                                       | Default   |
| -------- | ------------------------------ | ----------------------------------------------------------------- | --------- |
| `value`  | `HTMLInputAttributes['value']` | Bindable input value; native input attributes are also supported. | —         |
| `size`   | `InputSize`                    | Input size.                                                       | `default` |
| `files`  | `FileList`                     | Bindable file list for `type="file"`.                             | —         |

### InputPassword

| Property  | Type      | Description                            | Default |
| --------- | --------- | -------------------------------------- | ------- |
| `visible` | `boolean` | Bindable password visibility.          | `false` |
| `canHide` | `boolean` | Whether to show the visibility toggle. | `true`  |

### InputNumber

| Property        | Type         | Description                               | Default          |
| --------------- | ------------ | ----------------------------------------- | ---------------- |
| `stepAmount`    | `number`     | Step-button increment when `step="any"`.  | `1`              |
| `increaseLabel` | `string`     | Accessible label for the increase button. | `Increase value` |
| `decreaseLabel` | `string`     | Accessible label for the decrease button. | `Decrease value` |
| `start`         | `Snippet`    | Leading addon snippet.                    | —                |
| `wrapperClass`  | `ClassValue` | Additional classes for the group.         | —                |

`InputPassword` and `InputSearch` use tooltips for their controls, so wrap the app or these inputs in `TooltipProvider` from `@repo/ui/tooltip`.

`InputNumber` retains native number input attributes, keyboard interaction, validation, and numeric binding. The step buttons are excluded from the tab order; holding one repeats its action until released. Set `increaseLabel` and `decreaseLabel` to identify the field when multiple controls are present. When `step="any"`, the input retains unrestricted step validation.
