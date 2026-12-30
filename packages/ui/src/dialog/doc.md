---
title: 'Dialog'
description: 'Show content in a modal dialog.'
---

## Usage

Compose a `Root` around the trigger and content. The content should include a title, and may include a description and layout sections.

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Dialog from '@repo/ui/dialog';
</script>

<Dialog.Root>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open dialog</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Confirm changes</Dialog.Title>
			<Dialog.Description>Review your changes before continuing.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Body>Changes are ready to save.</Dialog.Body>
		<Dialog.Footer>
			<Dialog.Close>Cancel</Dialog.Close>
			<Button>Save</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
```

## Props

### Root

| Property | Type      | Description            | Default |
| -------- | --------- | ---------------------- | ------- |
| `open`   | `boolean` | Bindable dialog state. | —       |

### Content

| Property      | Type                                                                      | Description                      | Default   |
| ------------- | ------------------------------------------------------------------------- | -------------------------------- | --------- |
| `size`        | `DialogContentSize`                                                       | Panel size.                      | `default` |
| `hideClose`   | `boolean`                                                                 | Hides the built-in close button. | `false`   |
| `portalProps` | `ComponentProps<typeof import('@repo/ui/dialog').Content>['portalProps']` | Props for the portal.            | —         |

`Content` renders a portal and overlay. Use `Dialog.Close` for other close actions. The Bits UI primitives provide focus management and accessible dialog semantics.

## Sizes and styling

Set `size` on `Dialog.Content`:

| Size      | Layout                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------- |
| `sm`      | Centered panel, `w-sm` (24rem)                                                                 |
| `default` | Centered panel, `w-xl` (36rem); used when omitted                                              |
| `lg`      | Centered panel, `w-3xl` (48rem)                                                                |
| `full`    | Fullscreen panel using `inset-0`, without an outer border, rounding, shadow, or zoom animation |

Centered sizes retain a 1rem viewport margin and a maximum height of 32rem or the available viewport height, whichever is smaller. All sizes allow overflowing content to scroll.

Styled dialog parts define their styles in module-level `tv` functions inside their own components. `dialogContentVariants` and the derived `DialogContentSize` type are exported from `@repo/ui/dialog`. A compound variant applies the shared centered-panel styles to `sm`, `default`, and `lg`. Consumer `class` values override the generated styles.

When `Footer` immediately follows `Header` without a body, its top border is removed so the sections share one divider. A standalone `Header` or `Footer` has no divider, including when the built-in close button is present.
