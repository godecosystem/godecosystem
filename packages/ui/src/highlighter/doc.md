---
title: 'Highlighter'
description: 'Highlights literal, case-insensitive query matches in text without interpreting the text as HTML.'
---

## Usage

```svelte
<script lang="ts">
	import { Highlighter } from '@repo/ui/highlighter';
</script>

<Highlighter text="Build with Svelte" query="svelte" />
```

## Props

| Property | Type     | Description                                  | Default  |
| -------- | -------- | -------------------------------------------- | -------- |
| `text`   | `string` | Text to display.                             | Required |
| `query`  | `string` | Literal, case-insensitive text to highlight. | Required |

An empty or unmatched query leaves the text unchanged. Matches render as native `mark` elements, and text is escaped by Svelte rather than interpreted as HTML.

## Accessibility

The component renders ordinary text and semantic `mark` elements, preserving screen-reader text and avoiding HTML injection.
