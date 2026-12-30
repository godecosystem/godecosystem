---
title: 'Button'
description: 'A button for actions or links.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
</script>

<Button onclick={() => console.log('Saved')}>Save</Button>
```

## Props

| Property   | Type            | Description                                                               | Default   |
| ---------- | --------------- | ------------------------------------------------------------------------- | --------- |
| `variant`  | `ButtonVariant` | Visual style preset.                                                      | `default` |
| `size`     | `ButtonSize`    | Button size.                                                              | `default` |
| `href`     | `string`        | Renders a link instead of a button.                                       | —         |
| `disabled` | `boolean`       | Disables the button or removes the link's destination and keyboard focus. | —         |

Native button or anchor attributes are forwarded. Icon-only buttons need an accessible label.
