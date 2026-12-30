# Dialog

An accessible modal dialog built on Bits UI primitives, with composable sections, animated transitions, and an optional built-in close button.

## Files

- `dialog-trigger.svelte`: Element that opens the dialog.
- `dialog-overlay.svelte`: Animated backdrop rendered behind the dialog.
- `dialog-content.svelte`: Portaled dialog panel with size variants and an optional close button.
- `dialog-close.svelte`: Explicit close control for dialog content.
- `dialog-title.svelte`: Accessible title connected to the dialog panel.
- `dialog-description.svelte`: Supporting description connected to the dialog panel.
- `dialog-header.svelte`, `dialog-body.svelte`, and `dialog-footer.svelte`: Layout sections for dialog content.
- `dialog.stories.svelte`: Storybook examples for sizes and default and custom-close compositions.
- `index.ts`: Public barrel for dialog components and Bits UI root and portal primitives.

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
			<Button {...props} variant="outline">Open dialog</Button>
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

`Content` renders a portal and overlay and shows a close button by default; set `hideClose` to omit it. Use `Dialog.Close` for other close actions. The Bits UI primitives provide focus management and accessible dialog semantics.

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
