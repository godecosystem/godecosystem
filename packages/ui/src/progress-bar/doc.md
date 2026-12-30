---
title: 'Progress Bar'
description: 'A determinate, non-interactive horizontal progress indicator.'
---

## Usage

```svelte
<script lang="ts">
	import * as ProgressBar from '@repo/ui/progress-bar';
</script>

<ProgressBar.Root value={35} maxValue={100} aria-label="Upload progress">
	<ProgressBar.Progress />
</ProgressBar.Root>
```

## Props

| Property   | Type     | Description                                     | Default  |
| ---------- | -------- | ----------------------------------------------- | -------- |
| `value`    | `number` | Current progress, clamped to the allowed range. | Required |
| `maxValue` | `number` | Positive maximum value.                         | `1`      |

Non-finite values or non-positive maxima throw `RangeError`. Both parts accept span attributes, `class`, and bindable `ref`. Give the root an accessible name, or use `aria-hidden="true"` for decoration. There is no indeterminate mode.

The fill transitions between values over 300 ms with ease-out timing. Reduced-motion preferences disable the transition. Override the fill's transition utilities through `class` when a different duration or immediate updates are needed.
