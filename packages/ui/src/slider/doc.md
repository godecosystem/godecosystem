---
title: 'Slider'
description: 'Choose a value by moving a slider.'
---

## Usage and exports

```svelte
<script lang="ts">
	import * as Slider from '@repo/ui/slider';
	let value = $state(0.35);
</script>

<Slider.Root bind:value aria-label="Volume">
	<Slider.Range><Slider.Progress /></Slider.Range>
	<Slider.Thumb />
</Slider.Root>
```

`Root` is the only interactive element and must have an accessible name.
`Range` is the background track, `Progress` is its filled portion, and `Thumb`
is decorative. Render `Thumb` as a sibling of `Range` to avoid clipping it.

The root accepts padding to enlarge the hit area. An internal positioning wrapper
anchors the track and thumb to the padded content area, including in RTL.
Pointer values are measured against this inner area;
clicking the horizontal padding selects the nearest endpoint.

`Thumb` defaults to `align="exact"`, which centers it on the progress position,
overlapping each endpoint by half the thumb's width. Use
`<Slider.Thumb align="contain" />` to keep its full width within the track. Both
alignments respect root padding and RTL; provide enough padding if the centered
thumb should remain inside the root's edges.

The public subpath exports `Root` / `Slider` (also the default export),
`Range` / `SliderRange`, `Progress` / `SliderProgress`, and `Thumb` /
`SliderThumb`, with their `Slider*Props` types. All four accept span attributes,
classes, children, and a bindable `ref`.
`sliderThumbVariants` is also exported for generating thumb variant classes.

The rendered parts expose `slider`, `slider-content`, `slider-range`, `slider-progress`, and `slider-thumb` as `data-slot` hooks. Composed controls can override the root's `data-slot` without changing the slots of its visual parts.

## Thumb variants and orientation

`Thumb` accepts `variant="playback"` (the default) or `variant="scroll"`.
Playback retains the circular thumb, hidden until hover, keyboard focus, or an
active drag. Scroll renders an always-visible rounded rectangle, longer along the
slider's axis. Both support `align="exact"` and `align="contain"`, and custom
classes can override their dimensions.

Set `orientation` on `Root`; the track, progress, thumb, pointer input, and ARIA
orientation all follow it. Horizontal is the default. Vertical sliders increase
from bottom to top, regardless of RTL, and need a height or a parent with a
definite height.
Visual parts use the root's `data-orientation` with `group-data` classes; no
context is needed. Use matching `group-data-[orientation=vertical]` classes to
override vertical dimensions.

```svelte
<Slider.Root bind:value orientation="vertical" class="h-64" aria-label="Scroll position">
	<Slider.Range />
	<Slider.Thumb variant="scroll" align="contain" />
</Slider.Root>
```

The scroll variant changes appearance only: consumers still wire value changes
to their scroll target. Its size is not calculated from a viewport/content ratio.
`Progress` is optional when only a track and thumb are needed.

## Root props

| Property        | Type                         | Description                                                                                                             | Default        |
| --------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------- |
| `value`         | `number`                     | Bindable committed value, from zero to `maxValue`.                                                                      | Required       |
| `maxValue`      | `number`                     | Finite positive maximum.                                                                                                | `1`            |
| `step`          | `number`                     | Positive snap increment; pointer movement is continuous when omitted. Keyboard increments default to 1% of the maximum. | Unset          |
| `orientation`   | `'horizontal' \| 'vertical'` | Slider direction; vertical values increase from bottom to top.                                                          | `"horizontal"` |
| `canSeek`       | `boolean`                    | When true, pointer edits update `seekValue` and only commit `value` on release. Otherwise updates are live.             | `false`        |
| `canCancel`     | `boolean`                    | Escape or right-click cancels an active pointer edit, restoring the value captured **before** pointer-down.             | `true`         |
| `seekValue`     | `number`                     | Bindable pointer preview; resets to zero after the interaction.                                                         | `0`            |
| `isActive`      | `boolean`                    | Bindable pointer-interaction status. Treat this as an output.                                                           | `false`        |
| `disabled`      | `boolean`                    | Blocks interaction and removes the slider from the tab order.                                                           | `false`        |
| `onValueChange` | `(value: number) => void`    | Called for user-driven value changes, including restoring a cancelled live edit. Not called for external prop updates.  | Unset          |
| `onValueCommit` | `(value: number) => void`    | Called on pointer release or a handled value-changing keyboard command. Cancellation does not commit.                   | Unset          |

Values displayed and generated by pointer/keyboard input are clamped to the
allowed range; step rounding is clamped again so it cannot exceed `maxValue`.
External values are not rewritten merely because they are outside the range.
Nonfinite values, nonpositive/nonfinite maxima, and invalid steps throw explicit
configuration errors.

Pointer capture keeps dragging working outside the track. Only the primary
pointer button starts an edit. Losing capture, pointer cancellation, or disabling
the slider or changing its orientation during a drag cancels it. Component destruction releases capture and
cleans up the window cancellation handlers.

## Keyboard and accessibility

The root is focusable by default. Arrow keys adjust one step, Page Up/Down adjust ten steps, and Home/End go to the endpoints. Without an explicit `step`, the keyboard moves relative to the current value without snapping it to a grid. Horizontal arrows and pointer geometry respect inherited RTL direction. Up/Down always increase/decrease the value. Vertical sliders ignore Left/Right. Keyboard changes commit immediately, including in `canSeek` mode.

Provide `aria-label` or `aria-labelledby`; use `aria-valuetext` for meaningful units,
such as "1:23 of 4:05". The root reports the displayed preview while seeking.
The thumb becomes visible on keyboard focus as well as hover and dragging.
The root focus ring appears only for keyboard navigation, not mouse interaction.
Pointer and keyboard event handlers run before built-in behavior; preventing
their default action cancels the corresponding update (preventing pointer-up
cancels that edit).

The slider does not play media, manage timers, submit a native form input, or
support multiple thumbs.

## Playback and thumbnail scrolling

The **Spotify playback** story uses arbitrary values (1:23 of 4:05) with
`canSeek` to preview a new playback position without updating the committed time
until release. Its current-time label follows `seekValue` while `isActive`.
There is no actual audio, timer, connection, or autoplay.

The games layout composes the slider directly under its thumbnail carousel.
It uses the always-visible scroll thumb with contained alignment.
Its continuous values run from zero to one, matching Embla's `scrollProgress()`.
Changing the slider
scrolls **only the thumbnail strip**, not the selected main image/video. Arrows
and dragging update the slider on scroll and settle events. Selecting main media
still scrolls the strip to keep the selected thumbnail visible. The controls are
hidden when the strip has no scrollable positions and refresh on carousel
reinitialization. Seeking uses Embla's internal distance-scrolling API without
snap rounding, because the public `scrollTo` method accepts only snap indices.

## Initial implementation review

The following issues were found and corrected before integration:

- Cancellation captured the initial value after pointer-down had already changed it.
- A one-shot key listener stopped listening for Escape after any other key.
- Global pointer handlers could survive unmount, and edits were not tied to one pointer.
- There was no keyboard focus/navigation or disabled state; both root and thumb
  exposed separate slider roles.
- Progress width used an invalid CSS custom-property reference.
- Step rounding could exceed the maximum, and invalid maxima could generate `NaN`/`Infinity`.
- Default track/fill colors could disappear on light surfaces; focus did not reveal the thumb.

## Stories and tests

[slider.stories.svelte](slider.stories.svelte) contains default, stepped, disabled,
RTL, Spotify-style playback, and volume examples under **UI/Slider**.
The padded and centered-thumb examples demonstrate both thumb alignments on an
inset track.
Scroll, vertical playback, and vertical scroll examples demonstrate both thumb
variants and orientations.

From the repository root:

```sh
bun run --cwd packages/ui test -- src/slider/test/slider.test.ts
bun run --cwd packages/ui check
bun run --cwd packages/ui storybook
```
