# Progress Bar

A determinate, non-interactive horizontal progress indicator.

## Files

- `progress-bar.svelte` - track, validated value, and accessible progress range.
- `progress-bar-progress.svelte` - fill scaled by the track's progress.
- `index.ts` - exports the parts and their prop types.
- `progress-bar.stories.svelte` - values, direction, and styling examples.
- `test/` - range and rendering tests.

## Usage

```svelte
<script lang="ts">
	import * as ProgressBar from '@repo/ui/progress-bar';
</script>

<ProgressBar.Root value={35} maxValue={100} aria-label="Upload progress">
	<ProgressBar.Progress />
</ProgressBar.Root>
```

`value` is required and `maxValue` defaults to `1`. Values are clamped to the range; non-finite values or non-positive maxima throw `RangeError`. Both parts accept span attributes, `class`, and bindable `ref`. Give the root an accessible name, or use `aria-hidden="true"` for decoration. There is no indeterminate mode.

The fill transitions between values over 300 ms with ease-out timing. Reduced-motion preferences disable the transition. Override the fill's transition utilities through `class` when a different duration or immediate updates are needed.
