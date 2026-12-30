# View

`View` applies Tailwind view-state classes and reports visibility changes for a div by default, or for a custom child without adding a DOM element. It hides pending content before hydration and observes the target after JavaScript initializes.

## Files

- `view.svelte` - snippet-based component and observer
- `observer.ts` - shared intersection observer management
- `index.ts` - exports the component and its types
- `view.stories.svelte` - examples
- `test/` - component and observer tests

## Usage

For initialization-failure recovery, include the watchdog shown below in the application HTML head before application scripts:

```html
<script>
	setTimeout(() => {
		const pending = document.querySelectorAll('[data-view-pending]');
		if (pending.length)
			console.warn('[view] Initialization timed out; content remains visible.');
		for (const node of pending) node.setAttribute('data-view-failed', '');
	}, 5000);
</script>
```

```svelte
<View beforeView="opacity-0" class="transition-opacity">Content</View>
```

Use callbacks to trigger JavaScript, with or without view-state classes:

```svelte
<View
	onViewChange={(inView) => console.log('In view:', inView)}
	onInView={() => console.log('Entered view')}
	onOutView={() => console.log('Left view')}
>
	Tracked content
</View>
```

The first observer result calls `onViewChange` and either `onInView` or `onOutView`, even if the target starts outside the view. Later calls happen only when the qualifying visibility changes. Visibility uses the same `margin` and `threshold` as the classes, and callbacks run when the observer reports a change, independently of animation and reduced-motion preferences. With `once`, observation stops on the first qualifying entry, so no later exit is reported. Changing observer settings starts a new observation and reports its initial state. No callbacks fire if the observer cannot initialize.

Use a `child` snippet to render a different target:

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import { View } from '@repo/ui/view';
</script>

<View
	beforeView={['opacity-0', { 'translate-y-4': true }]}
	afterView="opacity-0"
	margin={{ top: 0, bottom: '-10%' }}
	threshold={0.5}
>
	{#snippet child({ props })}
		<Button {...props}>Learn more</Button>
	{/snippet}
</View>
```

For existing render-prop usage, rename `children(props)` to `child({ props })`.

Spread `props` onto exactly one DOM element, or a component that forwards its class, attributes, and attachments to one element. If adding a class, merge it with `props.class` instead of overwriting it. Use ordinary Tailwind classes for `beforeView` and `afterView`; Tailwind must be able to find the complete class names in source. Normal styles and transition utilities belong on `View` or the custom child.

For example, `<Button {...props} class={cn('duration-500', props.class)}>` preserves the view classes; import `cn` from `@repo/ui`.

`beforeView` and `afterView` accept `ClassValue`, including strings, arrays, and conditional objects.

Use `margin` to set the IntersectionObserver root margin using `top`, `right`, `bottom`, and `left` offsets. The default is `{ top: '-15%', bottom: '-15%' }`. Supplying it replaces the default inset; use `margin={{}}` for zero margins. Numeric values are pixels; strings may use `px` or `%`. Unspecified sides default to zero. Positive values expand the bounds; negative values shrink them. The specification resolves percentages against the root's width, even for the top and bottom; browser implementations may differ.

`threshold` defaults to `0.5` and `once` to `false`. The threshold is the visible fraction of the element within the adjusted bounds, from 0 to 1. Before and after states are determined by the element's position relative to the observer root. With `once`, observation ends at the first qualifying intersection, so no after-state is applied. Without it, states repeat in both directions. Large elements may never reach a high threshold.

Views with the same margin and threshold share an observer. Observers are disconnected after their last target is released.

Pending content is hidden until its observer initializes, then the before-state classes are applied. Initially visible content transitions from the before-state after initialization. Without JavaScript, or when reduced motion is requested, the child renders with its normal styles. View classes are also removed while the target or a descendant has focus. The watchdog reveals targets that have not initialized after five seconds on the initial page load. The watchdog needs an allowed inline script or an equivalent early external script. If all scripts are blocked while scripting remains enabled, it cannot recover. Animating an element's own geometry can affect intersection measurements.

For focusable content, avoid styles such as `hidden` or `invisible` that prevent focus from reaching the target. An opacity-hidden control can still be clicked or exposed to assistive technology; choose transition states appropriate for its behavior.
