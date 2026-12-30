---
title: 'Copy Button'
description: 'Copy text to the clipboard.'
---

## Usage

```svelte
<script lang="ts">
	import { CopyButton } from '@repo/ui/copy-button';
</script>

<CopyButton content="Text to copy" />
```

## Props

| Property  | Type                                          | Description                                                      | Default   |
| --------- | --------------------------------------------- | ---------------------------------------------------------------- | --------- |
| `content` | `string \| (() => string \| Promise<string>)` | Text to copy, or a function returning text or a promise of text. | Required  |
| `copied`  | `boolean`                                     | Bindable copied state.                                           | `false`   |
| `variant` | `ButtonVariant`                               | Shared button variant.                                           | `outline` |
| `size`    | `ButtonSize`                                  | Shared button size.                                              | `default` |

`CopyButtonTooltip` can wrap a custom trigger through its `child` snippet. Spread the provided `props` onto that trigger and bind `copied` to the state managed by the trigger. In this mode, the trigger is responsible for copying and resetting that state.
