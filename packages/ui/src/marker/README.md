# Marker

A labeled divider with horizontal rules on both sides of its content. Use it to separate alternative actions or groups of activity.

## Files

- `marker.svelte`: divider root with native attributes and a bindable element reference
- `marker-content.svelte`: label container
- `index.ts`: public components and aliases
- `marker.stories.svelte`: text, icon, and muted-label examples
- `test/`: composition and attribute-forwarding tests

## Usage

```svelte
<script lang="ts">
	import { Marker, MarkerContent } from '@repo/ui/marker';
</script>

<Marker>
	<MarkerContent>Or continue with</MarkerContent>
</Marker>
```

## API

- `Marker` (`Root`): a `div` accepting standard HTML attributes, `class`, a bindable `ref`, and a `children` snippet.
- `MarkerContent` (`Content`): a `span` with the same customization options and standard span attributes.

Apply width constraints to `Marker` and text styles to `MarkerContent`. This is a visual divider, not an interactive control; give icon-only content an accessible label.

## Stories

`marker.stories.svelte` includes text, icon, and muted-label examples under **UI/Marker**.
