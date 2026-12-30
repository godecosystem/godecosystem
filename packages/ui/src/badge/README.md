# Badge Component

A compact label component for displaying status, counts, or categories with multiple visual variants.

## Files

- `badge.svelte` - badge rendered as a `<span>` or `<a>`, with variant-based styling.
- `index.ts` - barrel exports.
- `badge.stories.svelte` - variants and sizes.
- `test/badge.test.ts` - badge rendering and variant tests.

## Usage

```svelte
<script lang="ts">
	import { Badge } from '@repo/ui/badge';
</script>

<Badge variant="success">Active</Badge>
<Badge variant="outline" href="/categories">Categories</Badge>
<Badge size="lg">Large</Badge>
```

The default variant is `default`; other variants include `secondary`, `success`, `warning`, `destructive`, `outline`, `ghost`, `link`, `foreground`, `muted`, and `flat`. Sizes are `default` and `lg`, with `default` preserving the standard badge appearance. Supplying `href` renders an anchor instead of a span.
