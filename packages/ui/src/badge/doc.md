---
title: 'Badge'
description: 'Display a status, count, or category.'
---

## Usage

```svelte
<script lang="ts">
	import { Badge } from '@repo/ui/badge';
</script>

<Badge>Active</Badge>
```

## Props

| Property  | Type           | Description                          | Default   |
| --------- | -------------- | ------------------------------------ | --------- |
| `variant` | `BadgeVariant` | Visual style preset.                 | `default` |
| `size`    | `BadgeSize`    | Badge size.                          | `default` |
| `href`    | `string`       | Renders an anchor instead of a span. | —         |
