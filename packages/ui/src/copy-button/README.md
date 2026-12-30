# Copy Button Component

A button that copies text to the clipboard and briefly shows a copied state. Built on the shared button component.

## Files

- `copy-button.svelte`: Button that writes `content` to the clipboard. `content` can be a string or a (possibly async) function. Supports button `variant`/`size`, a `timeout` for the copied state, a bindable `copied` flag, and a `children` snippet that receives `{ copied }`. Clipboard failures switch the button to an error state with an accessible message.
- `copy-button-tooltip.svelte`: Copy button with a tooltip, or a tooltip for a custom trigger supplied through a `child` snippet.
- `copy-button.stories.svelte`: Storybook stories
- `index.ts`: Barrel export of `CopyButton` and its prop types

## Usage

```svelte
<script lang="ts">
	import { CopyButton } from '@repo/ui/copy-button';
</script>

<CopyButton content="Text to copy" />
```

`CopyButtonTooltip` can wrap a custom trigger through its `child` snippet. Spread the provided `props` onto that trigger and bind `copied` to the state managed by the trigger. In this mode, the trigger is responsible for copying and resetting that state.
