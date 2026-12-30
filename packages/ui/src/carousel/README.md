# Carousel

A Svelte 5 Embla carousel with separate context, viewport, track, slides, and
navigation controls. No service or application feature switch is required.

## Files

- `carousel.svelte` and `carousel-context.svelte.ts` provide the root and reactive Embla context.
- `carousel-viewport.svelte`, `carousel-content.svelte`, and `carousel-item.svelte` form the viewport, track, and slides.
- `carousel-previous.svelte` and `carousel-next.svelte` provide navigation.
- `index.ts` exports the public components and types.
- `carousel.stories.svelte` and `test/` contain examples and behavior tests.

## Usage

```svelte
<script lang="ts">
	import * as Carousel from '@repo/ui/carousel';
</script>

<Carousel.Root class="flex w-full max-w-lg items-center gap-4" aria-label="Featured projects">
	<Carousel.Previous />
	<Carousel.Viewport class="min-w-0 flex-1 mask-none px-0">
		<Carousel.Content class="-ms-4">
			{#each ['One', 'Two', 'Three'] as title, index (title)}
				<Carousel.Item aria-label={`${index + 1} of 3`}>
					<div class="bg-card rounded-lg border p-8">{title}</div>
				</Carousel.Item>
			{/each}
		</Carousel.Content>
	</Carousel.Viewport>
	<Carousel.Next />
</Carousel.Root>
```

- `Root` creates context and holds configuration; it does not initialize Embla.
- `Viewport` owns the Embla action, its measured element, and API destruction.
- `Content` is the flex track; `Item` is a non-shrinking, full-basis slide.
- `Previous` and `Next` consume the context and use the shared `Button` component.

Use one viewport and one content track per root. Headers and controls can be
siblings of the viewport inside the root without changing Embla's measurements.
Controls use the nearest `Root` by default, or accept a `context` override.
For side-by-side controls, use `flex items-center gap-4` on `Root` and
`min-w-0 flex-1` on `Viewport` so it fills the space between the buttons.

All six components support a bindable `ref` and custom classes. The barrel also
exports `Carousel`, `CarouselViewport`, `CarouselContent`, `CarouselItem`,
`CarouselPrevious`, and `CarouselNext` aliases.

## Configuration

| Root prop                           | Default        | Behavior                                                                                                                           |
| ----------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `orientation`                       | `'horizontal'` | `'horizontal'` or `'vertical'`; controls slide layout, button rotation, and Embla's axis.                                          |
| `options`                           | `{}`           | Reactive Embla options, such as `align`, `loop`, and `startIndex`.                                                                 |
| `plugins`                           | `[]`           | Reactive Embla plugin instances. No autoplay plugin is installed by this component.                                                |
| `setCtx`                            | No-op          | Receives the context before initialization and `undefined` on callback replacement or unmount. Check `ready` before using the API. |
| `children`, `class`, div attributes | Unset          | Rendered or forwarded to the root div.                                                                                             |

Set options and plugins on `Root`, not `Viewport`. The viewport accepts ordinary
div attributes and a ref. `orientation` takes precedence over `options.axis`.
By default Embla locates the track using `[data-embla-container]` and slides using
`[data-embla-slide]`; overriding those options requires matching markup.

Unlike [shadcn-svelte](https://www.shadcn-svelte.com/docs/components/carousel), this
family has an explicit `Viewport`, uses `options` instead of `opts`, and exposes
context through `setCtx` rather than a raw API through `setApi`. It is not a
drop-in replacement.

## Previous and next buttons

Both controls default to `variant="outline"`, `size="icon"`, `type="button"`, and
Lucide arrow icons. They have default accessible labels ("Previous slide" and
"Next slide"). Override `aria-label` for localization or a more specific name.
You can customize `variant`, `size`, `class`, `children`, and other button
attributes. Link rendering (`href`) and submit types are deliberately excluded.

The controls stay in normal document flow. Vertical orientation only rotates each
button by 90 degrees; it does not change positioning or layout direction. Compose
their surrounding layout as needed:

```svelte
<div class="mt-4 flex gap-2">
	<Carousel.Previous />
	<Carousel.Next />
</div>
```

Place that group inside `Root`, or pass a context captured with `setCtx`. A button is disabled before initialization or when
its direction cannot scroll. `disabled={true}` additionally disables it; setting
`disabled={false}` does not override a track boundary. Looping follows Embla's
actual capabilities (it may disable looping when there is insufficient content).

Both controls accept `context?: EmblaContext`. A defined override takes precedence
over the nearest root for scrolling, keyboard handling, boundary state, and
orientation. Changes to the prop are reactive; `undefined` falls back to the nearest
root. Outside a root, controls stay disabled until a context is available.
This also lets controls inside a thumbnail carousel target the main gallery:

```svelte
<Carousel.Previous context={mainCarousel} aria-label="Previous media" />
<Carousel.Next context={mainCarousel} aria-label="Next media" />
```

Clicking scrolls in the button's direction. While **either button is focused**,
`ArrowLeft` scrolls previous and `ArrowRight` scrolls next, including in vertical
mode. Handled keys prevent page scrolling. Modified arrow keys are left alone.
Enter and Space retain native button activation. There is no root-wide keyboard
handler, so arrows in slide inputs are not intercepted.

Custom `onclick` and `onkeydown` handlers run first; call `event.preventDefault()`
to cancel the built-in action. Native disabled buttons cannot receive keyboard
focus; at an endpoint, use the remaining enabled button's opposite arrow key.

## Context and custom controls

The public export includes `EmblaContext`, `getEmbla`, `CarouselProps`,
`CarouselAPI`, `CarouselOptions`, `CarouselPlugins`, `CarouselPreviousProps`, and
`CarouselNextProps`. `getEmbla()` is for descendants initialized within `Root`.

```svelte
<script lang="ts">
	import * as Carousel from '@repo/ui/carousel';
	import type { EmblaContext } from '@repo/ui/carousel';

	let context = $state<EmblaContext>();
</script>

<Carousel.Root aria-label="Projects" setCtx={(value) => (context = value)}>
	<!-- Viewport, Content, and Item components go here. -->
</Carousel.Root>
<div class="mt-4 flex items-center gap-3">
	<Carousel.Previous {context} size="default">Previous</Carousel.Previous>
	<p aria-live="polite">Position {(context?.selectedIndex ?? 0) + 1}</p>
	<Carousel.Next {context} size="default">Next</Carousel.Next>
</div>
```

Context exposes reactive `api`, `ready`, `selectedIndex`, `canScrollPrev`, and
`canScrollNext`, plus getters for root orientation/options/plugins. `scrollPrev`
and `scrollNext` are stable callable wrappers: safe before initialization and
usable directly as event handlers.

`selectedIndex` is a **zero-based scroll-snap index**, not necessarily an individual
slide index when slides are grouped. Selection and boundary state refresh on
`select` and `reInit`. Removing the viewport resets API/state; remounting it
reconnects the same context to a new API. The action destroys its API once; the
context only removes its event subscriptions.

## Sizing and spacing

- Horizontal items default to `basis-full ps-4`. Pair them with
  `Content class="-ms-4"`. Use `class="sm:basis-1/2 lg:basis-1/3"` for multiple items.
- Vertical items default to `basis-full pt-4`. Pair them with
  `Content class="-mt-4"`.
- Vertical layouts require definite viewport **and track** heights; give both
  `Viewport` and `Content` `class="h-72"`, for example.
- Override both item padding and the track's negative margin when changing spacing.
- The viewport adds `px-4` horizontally or `py-4` vertically. The edge mask fades
  across the first and last `1rem`, staying opaque from `1rem` to `calc(100% - 1rem)`.
  Use `mask-none` to remove the fade and `px-0` (horizontal) or `py-0` (vertical)
  to remove the padding. If changing the padding, update the mask stops to match.

## Accessibility boundaries

Root supplies `role="region"` and `aria-roledescription="carousel"`; slides supply
`role="group"` and `aria-roledescription="slide"`. Supply an accessible root name
and slide labels such as "1 of 5". Icons are decorative; button names remain
available to assistive technology.

The controls provide keyboard navigation, but the carousel does not automatically
announce selection changes or remove off-screen slide contents from the tab order.
Compose a polite live region if needed and review focus behavior for interactive
slides. Autoplay, if added by a consumer, needs pause controls and a reduced-motion
policy; neither is implemented here.

## Stories and tests

[carousel.stories.svelte](carousel.stories.svelte) contains horizontal, responsive
multi-item, vertical, custom-control, and thumbnail-gallery examples under **UI/Carousel**.

The **Thumbnails** story composes two independent carousels. Thumbnail buttons call
the main API's `scrollTo(index)`, and `aria-pressed` reflects the main context's
`selectedIndex`. An effect scrolls the thumbnail carousel to that same index when
main selection changes (including dragging and previous/next navigation). The
thumbnail carousel uses `containScroll: 'keepSnaps'` to retain a snap for each
thumbnail, so the two indices correspond even when several thumbnails are visible.
Its own previous/next buttons move the strip without changing the main selection.

From the repository root:

```sh
bun run storybook
bun run typecheck
```

Run `bun run --cwd packages/ui test src/carousel/test/carousel.test.ts` for the focused test.
