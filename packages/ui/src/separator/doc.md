---
title: 'Separator'
description: 'A horizontal or vertical divider built on Bits UI.'
---

## Usage

```svelte
<script lang="ts">
	import { Separator } from '@repo/ui/separator';
</script>

<Separator />
<Separator orientation="vertical" decorative />
```

## Props

| Property      | Type                         | Description                                                  | Default      |
| ------------- | ---------------------------- | ------------------------------------------------------------ | ------------ |
| `orientation` | `'horizontal' \| 'vertical'` | Horizontal or vertical divider.                              | `horizontal` |
| `decorative`  | `boolean`                    | Hides a purely decorative divider from assistive technology. | —            |

Set `decorative` when the divider does not convey a meaningful separation; otherwise it is exposed as a separator to assistive technology. The component forwards Bits UI separator props, native attributes, and `class`.
