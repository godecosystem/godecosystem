# Gradient fade

A decorative fade from the theme background color to transparent.

## Files

- `gradient-fade.svelte` - directional fade with customizable classes.
- `index.ts` - exports `GradientFade`, `gradientFadeVariants`, and their types.
- `gradient-fade.stories.svelte` - available directions.
- `test/` - direction and rendering tests.
- `doc.md` and `examples/` - website documentation and preview.

## Usage

```svelte
<script lang="ts">
	import { GradientFade } from '@repo/ui/gradient-fade';
</script>

<GradientFade />
<GradientFade direction="right" class="h-24 w-6" />
```

The `direction` prop points from the background color toward transparency and defaults to `top`. It accepts `top`, `top-right`, `right`, `bottom-right`, `bottom`, `bottom-left`, `left`, and `top-left`. The default height is `h-6`; use `class` to change its dimensions, color, or positioning. The fade is non-interactive, hidden from assistive technology, and not sticky. Native div attributes are forwarded.

Use the exported `gradientFadeVariants` function to apply the same styles elsewhere; it accepts `direction` and `class` options.
