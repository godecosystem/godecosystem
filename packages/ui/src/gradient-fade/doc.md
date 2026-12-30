---
title: 'Gradient fade'
description: 'A decorative directional fade from the background color to transparent.'
---

## Usage

```svelte
<script lang="ts">
	import { GradientFade } from '@repo/ui/gradient-fade';
</script>

<GradientFade />
```

## Props

| Property    | Type                                                                                                     | Description                                                           | Default |
| ----------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------- |
| `direction` | `'top' \| 'top-right' \| 'right' \| 'bottom-right' \| 'bottom' \| 'bottom-left' \| 'left' \| 'top-left'` | Direction from the background color toward transparency.              | `top`   |
| `class`     | `string`                                                                                                 | Additional classes, including size, color, and positioning overrides. | —       |

The fade defaults to a height of `h-6`, is hidden from assistive technology, and does not intercept pointer events. Native div attributes are forwarded.
