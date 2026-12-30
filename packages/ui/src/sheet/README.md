# Sheet

A side-positioned modal panel built on Bits UI's dialog primitives.

## Files

- `sheet-content.svelte` - portaled panel with configurable `side` and required content snippet.
- `sheet-overlay.svelte` - modal backdrop.
- `sheet-trigger.svelte` and `sheet-close.svelte` - controls for opening and closing the panel.
- `index.ts` - exports `Root`, `Portal`, `Overlay`, `Content`, `Trigger`, and `Close`, with `Sheet`-prefixed aliases.
- `sheet.stories.svelte` - examples for each panel side.
- `test/` - opening, closing, and side-position tests.

## Usage

```svelte
<script lang="ts">
	import * as Sheet from '@repo/ui/sheet';
	import { Dialog } from 'bits-ui';
</script>

<Sheet.Root>
	<Sheet.Trigger>Open settings</Sheet.Trigger>
	<Sheet.Content side="right">
		<Dialog.Title>Settings</Dialog.Title>
		<Dialog.Description>Manage your preferences.</Dialog.Description>
		<Sheet.Close />
	</Sheet.Content>
</Sheet.Root>
```

`side` accepts `top`, `right`, `bottom`, or `left` and defaults to `right`. Give each sheet an accessible title and description using Bits UI's dialog title and description primitives. `Content` renders the overlay and panel in a portal and accepts a `portalProps` object for the portal. The root supports Bits UI dialog props, including bindable `open`; triggers and close controls support their corresponding Bits UI props. Use `Sheet.Close` for explicit close actions.
