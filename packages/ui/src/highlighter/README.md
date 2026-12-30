# Highlighter

Highlights literal, case-insensitive query matches in text without interpreting the text as HTML.

## Usage

```svelte
<script lang="ts">
	import { Highlighter } from '@repo/ui/highlighter';
</script>

<Highlighter text="Build with Svelte" query="svelte" />
```

`text` and `query` are required strings. An empty or unmatched query leaves the text unchanged. Matches render as native `mark` elements, and text is escaped by Svelte rather than interpreted as HTML.

## Files

- `highlighter.svelte`: Component that renders text and highlights matching query parts.
- `highlighter.stories.svelte`: Storybook examples for matching, case differences, empty queries, and literal special characters.
- `index.ts`: Public barrel for the component.

## Accessibility

The component renders ordinary text and semantic `mark` elements, preserving screen-reader text and avoiding HTML injection.
