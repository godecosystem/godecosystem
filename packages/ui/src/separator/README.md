# Separator

A horizontal or vertical divider built on Bits UI.

## Files

- `separator.svelte` - styled separator with bindable `ref`.
- `index.ts` - exports `Separator`, `Root`, and the default component.
- `separator.stories.svelte` - orientations and decorative state.
- `test/` - orientation and accessibility tests.

## Usage

```svelte
<script lang="ts">
	import { Separator } from '@repo/ui/separator';
</script>

<Separator />
<Separator orientation="vertical" decorative />
```

Orientation defaults to `horizontal`. Set `decorative` when the divider does not convey a meaningful separation; otherwise it is exposed as a separator to assistive technology. The component forwards Bits UI separator props, native attributes, and `class`.
