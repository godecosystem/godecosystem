---
title: 'Marker'
description: 'Separate content with a labeled divider.'
---

## Usage

```svelte
<script lang="ts">
	import * as Marker from '@repo/ui/marker';
</script>

<Marker.Root>
	<Marker.Content>Or continue with</Marker.Content>
</Marker.Root>
```

## Props

### Marker

| Property   | Type             | Description                             | Default |
| ---------- | ---------------- | --------------------------------------- | ------- |
| `children` | `Snippet`        | Content between the divider lines.      | —       |
| `ref`      | `HTMLDivElement` | Bindable reference to the root element. | `null`  |
| `class`    | `ClassValue`     | Additional root classes.                | —       |

## API

| Part                        | Element | Description              |
| --------------------------- | ------- | ------------------------ |
| `Marker` (`Root`)           | `div`   | Divider container.       |
| `MarkerContent` (`Content`) | `span`  | Label between the rules. |

Both accept native attributes, `class`, a bindable `ref`, and a `children` snippet.

Apply width constraints to `Marker` and text styles to `MarkerContent`. This is a visual divider, not an interactive control; give icon-only content an accessible label.

## Stories

`marker.stories.svelte` includes text, icon, and muted-label examples under **UI/Marker**.
