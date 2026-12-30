# Select

A single- or multiple-selection control built on Bits UI.

## Files

- `index.ts` - exports the Bits UI root and styled parts.
- `select-trigger.svelte`, `select-value.svelte`, `select-icon.svelte` - trigger and selected value.
- `select-content.svelte`, `select-portal.svelte` - positioned, portalled content.
- `select-container.svelte`, `select-viewport.svelte`, `select-scroller.svelte` - composable positioned container and scrolling viewport.
- `select-header.svelte`, `select-footer.svelte`, `select-scroll-context.svelte.ts` - sticky sections and shared scroll state.
- `select-group.svelte`, `select-group-heading.svelte`, `select-label.svelte` - grouping and labels.
- `select-item.svelte`, `select-separator.svelte` - options and separator.
- `select-scroll-up-button.svelte`, `select-scroll-down-button.svelte` - scrolling controls.
- `select.stories.svelte` - single- and multiple-selection examples.
- `test/` - interaction tests.

## Usage

```svelte
<script lang="ts">
	import * as Select from '@repo/ui/select';

	let value = $state('');
</script>

<Select.Root type="single" bind:value>
	<Select.Trigger aria-label="Choose a fruit"
		><Select.Value placeholder="Choose a fruit" /></Select.Trigger
	>
	<Select.Content>
		<Select.Item value="apple" label="Apple" />
		<Select.Item value="pear" label="Pear" />
	</Select.Content>
</Select.Root>
```

For `type="multiple"`, bind an array of strings instead. `Trigger` uses the shared Button and accepts its `size` and `variant` options, defaulting to `size="default"` and `variant="outline"`. `Content` supplies its own portal and accepts `portalProps`. Associate the trigger with an accessible label. Group headings use `GroupHeading` inside `Group`; `Label` is a styled visual label, not a group-heading alias.

`Content` provides a scrollable viewport with a visible scrollbar, sticky header and footer fades, and scroll buttons that appear when more options are available in that direction. Its height is limited by the available space; a `max-h-*` class can impose a smaller limit.

Keyboard navigation and the initially highlighted selection scroll clear of the sticky header and footer surfaces, including their overflowing content; the decorative fades may still overlap items. Pointer scrolling remains under the user's control.

For custom layouts, replace `Content` with `Container` and `Scroller`, and compose the sticky sections and controls as needed:

```svelte
<Select.Container class="max-h-64">
	{#snippet children(scroll)}
		<Select.Scroller>
			<Select.Header>
				<div class="bg-popover pointer-events-auto p-2">Choose a fruit</div>
				{#if scroll.canScrollUp}
					<div class="bg-popover pointer-events-auto p-2"><Select.ScrollUpButton /></div>
				{/if}
			</Select.Header>
			<div class="flex-auto shrink-0 px-2">
				<Select.Item value="apple" label="Apple" />
				<Select.Item value="pear" label="Pear" />
			</div>
			<Select.Footer>
				{#if scroll.canScrollDown}
					<div class="bg-popover pointer-events-auto p-2">
						<Select.ScrollDownButton />
					</div>
				{/if}
			</Select.Footer>
		</Select.Scroller>
	{/snippet}
</Select.Container>
```

`Container` accepts the same positioning, portal, and ref props as `Content` and supplies reactive `canScrollUp` and `canScrollDown` values to its children snippet. `Scroller` owns the scrolling viewport and inner column, using `Viewport` to preserve Bits UI keyboard and selected-option scrolling. Its `class`, div attributes, and `ref` apply to the viewport. Use one scroller per container. `Header` and `Footer` provide sticky fades without adding padding; give interactive custom content `pointer-events-auto`. Scroll buttons render only their own element, accept `class`, `ref`, and a `delay` callback, and can be wrapped and shown conditionally using the snippet's scroll state.
