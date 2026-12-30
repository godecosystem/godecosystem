# Tree

A composable, list-based tree with collapsible folders, full-width interactive rows,
keyboard navigation, optional leaf selection, and optional indentation guides.

## Files

- `tree.svelte`: Root tree context and roving keyboard navigation
- `tree-context.svelte.ts`: Tree node state, selection, expansion, and focus management
- `tree-group.svelte`: Structural list item for an expandable folder
- `tree-group-trigger.svelte`: Accessible folder trigger
- `tree-group-content.svelte`: Animated folder content list
- `tree-item.svelte`: Structural list item for a leaf
- `tree-button.svelte`: Accessible selectable leaf row
- `tree-control.svelte`: Interactive control inside a row, such as a checkbox or icon button
- `tree-border.svelte`: Optional decorative indentation guide
- `tree-styles.ts`: Shared row layout and interaction classes
- `tree.stories.svelte`: Storybook examples
- `test/tree.test.ts` and `test/tree.test-fixture.svelte`: Interaction and accessibility tests
- `index.ts`: Barrel exports

```svelte
<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import * as Tree from '@repo/ui/tree';
</script>

<Tree.Root aria-label="Files">
	<Tree.Group id="source">
		<Tree.GroupTrigger>
			<ChevronRight
				class="transition-transform group-data-[state=open]/tree-trigger:rotate-90"
			/>
			<span>Source</span>
		</Tree.GroupTrigger>
		<Tree.GroupContent>
			<Tree.Border />
			<Tree.Item>
				<Tree.Button onclick={() => console.info('Open app.ts')}>app.ts</Tree.Button>
			</Tree.Item>
		</Tree.GroupContent>
	</Tree.Group>
</Tree.Root>
```

`Tree.Border` is optional; no guide is rendered by default. All components also have
explicit aliases, such as `TreeGroup`, `TreeGroupTrigger`, and `TreeButton`; `Root` is
also exported as `Tree`.

## Structure and customization

- `Root` renders `<ul role="tree">`. Supply an accessible name with `aria-label` or
  `aria-labelledby`.
- `Group` composes the existing collapsible with a structural `<li role="none">`. It supports
  `bind:open`, `disabled`, and the collapsible's change callbacks. Each group requires
  a stable, unique `id` to identify its saved expansion state.
- `GroupTrigger` renders the group's row and toggles its collapsible. Its internal
  `group/tree-trigger` class and `data-state` support custom icon rotation without an
  extra component. The row carries `role="treeitem"` and owns its child group through
  `aria-owns`.
- `GroupContent` renders a single animated `<ul role="group">` with no wrapper.
  Place groups, items, and optional borders directly inside it.
  Its descendants remain mounted, become inert immediately, and are hidden after closing.
  The root retains each group's expansion state separately from its DOM.
- `Item` renders a structural leaf `<li role="none">`; `Button` renders its row as
  `<button type="button" role="treeitem">`. Keep the structural item separate from its row.
- `Control` marks an interactive element inside a row. See [Row controls](#row-controls).
- `Border` renders a single absolute, accessibility-hidden decorative `<li>`.
  It adds no wrapper, stays out of the list layout, and does not register as a tree
  node or participate in keyboard navigation. All direct list children remain valid
  `<li>` elements.

Use one trigger per group and one button per item. Put decorative content inside those
rows, and wrap interactive content in `Control`. Disabled groups also disable their
descendants.
Native `onclick` handlers run for plain activation; calling `preventDefault()` in a
group trigger handler prevents its default toggle.

Icons and labels are ordinary children. Bind the group's `open` prop to switch between
folder icons. No `value` or text prop is required on groups: their stable `id` identifies
them and typeahead reads row labels. Use `aria-label` or `aria-labelledby` on a row when its
visible contents do not provide the intended name. Mark decorative icons `aria-hidden`.

Rows render a `<button>` by default. The trigger and button accept a `child({ props })`
snippet to replace that element, for example with a `<div>` for rows with controls.
Spread all supplied props onto a single focusable element to retain behavior,
attributes, and reference attachments. The tree activates rows on click, Enter, and
Space, so the replacement does not need native button behavior.
Default button rows translate down slightly when pressed; custom child rows do not.

To customize trigger contents without replacing its row, use `children({ open })`:

```svelte
<Tree.GroupTrigger>
	{#snippet children({ open })}
		<ChevronRight class="transition-transform group-data-[state=open]/tree-trigger:rotate-90" />
		<span>{open ? 'Open folder' : 'Closed folder'}</span>
	{/snippet}
</Tree.GroupTrigger>
```

## Row controls

Wrap each interactive element inside a row in `Control`. Its `child({ props })` snippet
composes any control, such as a checkbox, a drag handle, or an icon button with a tooltip.
Spread the supplied props onto the control's focusable element. Interactive content
can't be nested in a button, so render the row as a `<div>` through its `child` snippet:

```svelte
<Tree.Item>
	<Tree.Button aria-label="Engineer" onclick={openRole}>
		{#snippet child({ props: rowProps })}
			<div {...rowProps}>
				<Tree.Control>
					{#snippet child({ props })}
						<Checkbox {...props} aria-label="Include Engineer" bind:checked />
					{/snippet}
				</Tree.Control>
				<span>Engineer</span>
			</div>
		{/snippet}
	</Tree.Button>
</Tree.Item>
```

- Controls are never Tab stops; the tree keeps one tab stop. Reach them with the arrow
  keys from their row, as in the treegrid pattern described under
  [Keyboard interaction](#keyboard-interaction).
- Clicking a control and pressing keys in it keep the control's own behavior and do not
  activate, select, or toggle the row. Arrow keys that a control handles itself and
  prevents, such as during a keyboard drag, are not handled by the tree.
- Typeahead ignores controls. A row's accessible name is computed from its contents,
  including controls, so give rows with controls an `aria-label` or `aria-labelledby`.
- A control must be inside `Button` or `GroupTrigger`; controls between rows are invalid
  tree children.

Items and groups forward attributes and attachments to their `<li>`, so rows can be made
sortable. Group content is a flex column, so a drag preview can reorder siblings with the
CSS `order` property.

## Expansion state

`Root` owns an expansion object keyed by group ID. It is internal by default; bind
`expanded` when the application needs to read, control, or persist it:

```svelte
<script lang="ts">
	import * as Tree from '@repo/ui/tree';

	let expanded = $state<Tree.TreeExpandedState>({
		source: true,
		components: false
	});
</script>

<Tree.Root aria-label="Files" bind:expanded>
	<Tree.Group id="source" open>
		<Tree.GroupTrigger>Source</Tree.GroupTrigger>
		<Tree.GroupContent>
			<Tree.Group id="components" open>
				<Tree.GroupTrigger>Components</Tree.GroupTrigger>
				<Tree.GroupContent>
					<!-- Items -->
				</Tree.GroupContent>
			</Tree.Group>
		</Tree.GroupContent>
	</Tree.Group>
</Tree.Root>
```

An existing entry wins over the group's initial `open` prop, including an explicit
`false`. Missing entries use the group's default (`open` defaults to `false`).
User toggles, keyboard expansion, individual `bind:open` updates, and external changes
to `expanded` stay synchronized. Removing an entry resets a mounted group to its
initial default.

IDs must be stable and unique; do not use array positions or generated component IDs.
Use keyed each blocks when rendering data. Expansion survives ancestor collapse,
remounting, and reordering because the saved object lives at the root. Entries are
retained when groups unmount; applications can remove stale keys when deleting data.
Persist the bound object yourself if it must survive destroying the root or page reloads.
Other local state is not preserved if the application unmounts a branch.

## Indentation and borders

Depth is derived from each node's parent in context: root rows use level `0`, and
each child node uses its parent's level plus one. Group content and its border use
the owning group's level plus one. `data-tree-level` exposes this visual depth;
`aria-level` is one-based. Manual depth props are unnecessary.

Lists and rows stay full-width. Tailwind arbitrary utilities apply indentation only to
row padding, so the entire row remains clickable, including the space before its label.
No separate component stylesheet is required.

Customize inherited layout values using Tailwind:

```svelte
<Tree.Root
	aria-label="Files"
	class="[--tree-icon-size:1.25rem] [--tree-indent:1.25rem] [--tree-inset:0.75rem]"
>
	<!-- Groups and items -->
</Tree.Root>
```

Defaults are `1rem` per level, `0.5rem` starting inset, and `1rem` for direct SVG icons.
Leaf rows reserve space for a leading disclosure icon and the row gap, aligning their
contents with folder contents. For trees without disclosure icons, set
`--tree-leaf-offset: 0px` on the root or override a button's start padding.
Custom icon sizes or gaps on individual rows require a matching leaf offset.

Borders align with the center of the leading disclosure icon and have `pointer-events-none`.
For a different icon layout, override the border's positioning utility to match.
Row indentation and border positioning use logical properties.

Rows expose `data-slot`, `data-tree-level`, and leaf rows expose `data-selected`.
Use `class` and Tailwind state variants for appearance.

### Interactive border colors

`Tree.Border` is interactive by default: hover uses `border-muted-foreground`, and
selected immediate child files use `border-primary`. Hovering an open group trigger
highlights the border below it, inside its own content. Hovering a closed group
trigger highlights its parent's border beside it instead; a closed root group has
no parent border to highlight. Hovering a file highlights its containing group's
border. Nested borders remain independent, and selection takes priority over hover.

Override these colors using the same Tailwind arbitrary variants:

```svelte
<Tree.Border
	class="
		[li:has(>[data-slot=tree-group-trigger]:where([aria-expanded=true]):hover)>ul>&]:border-success
		[ul:has(>li>[data-slot=tree-group-trigger]:where([aria-expanded=false]):hover)>&]:border-success
		[ul:has(>li>[data-slot=tree-button]:hover)>&]:border-success
		[ul:has(>li>[data-slot=tree-button][aria-selected=true])>&]:border-warning
	"
/>
```

Replace those color utilities with any theme token, arbitrary color, or other border
style. `Tree.Border` includes `transition-colors`; override duration as needed.
Selection highlighting requires selection to be enabled on the tree.

The `>li>` portion restricts matching to immediate child rows. The final `>&` restricts
the style to a border directly inside that matching list. This avoids ancestor
`group-hover` or `group-has` rules leaking into nested borders. The trigger selector
for an open group instead matches the owning group's direct trigger and content.
Expansion checks use `:where()` to avoid increasing specificity, preserving
selection priority. No JavaScript hover state is needed. Borders remain opt-in:
omit `Tree.Border` to show no guide.

## Selection and activation

`selection` defaults to `"none"`. `"single"` and `"multiple"` enable leaf selection.
Folder rows always toggle expansion and are not selectable.

```svelte
<script lang="ts">
	let selected = $state<string[]>([]);
</script>

<Tree.Root aria-label="Files" selection="multiple" bind:selected>
	<Tree.Item value="app">
		<Tree.Button onclick={openApp}>app.ts</Tree.Button>
	</Tree.Item>
</Tree.Root>
```

An optional, unique `value` on an item makes `selected` useful to application code;
otherwise it contains generated IDs. Use stable data IDs, not names or indexes.
Selections are retained across collapsing and filtering. With selection disabled,
existing selected values have no effect and `aria-selected` is omitted. Single mode
retains at most the first selected value.

- Plain file click selects it, when enabled, and calls `onclick`.
- Ctrl/Cmd-click toggles a file in multiple mode without activation.
- Shift-click selects an inclusive range of visible, enabled leaves without activation.
- Ctrl/Cmd+Shift-click adds that range to the existing selection.
- Modifier clicks also suppress activation in single mode.
- With selection off, modifier clicks still run the ordinary action.

## Keyboard interaction

Focus and selection are independent. The tree has one roving tab stop on its rows:
`GroupTrigger` and `Button`. Structural list items are never focus targets.
`focus-visible` rings, rounding, and transitions apply directly to the focused row,
not to the surrounding branch or its descendants. Customize them using each row's
`class` prop. Keyboard-focused rows use `focus-visible:relative` and a positive
z-index to paint above adjacent rows. An ancestor's
`overflow: hidden` still clips focus indicators regardless of z-index; group content
uses it to clip the slide animation.

| Key                            | Behavior                                                   |
| ------------------------------ | ---------------------------------------------------------- |
| Up / Down                      | Previous / next visible, enabled node                      |
| Right                          | Move to the row's first control                            |
| Left                           | Nothing on a row; see the control keys below               |
| Home / End                     | First / last visible, enabled node                         |
| Letters                        | Typeahead using row labels                                 |
| Enter                          | Activate the file or toggle the group                      |
| Space                          | Toggle group; select file when enabled, otherwise activate |
| Shift + Up / Down / Home / End | Extend a leaf selection in multiple mode                   |
| Ctrl/Cmd + A                   | Select all visible, enabled leaves in multiple mode        |
| Tab / Shift + Tab              | Leave the tree                                             |

Rows with controls follow the [treegrid](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/)
pattern: Right and Left only move through a row's controls and never expand or collapse a
group. Enter, Space, or a click toggles a group, and Down reaches its children.

| Key on a control | Behavior                                                              |
| ---------------- | --------------------------------------------------------------------- |
| Right / Left     | Next / previous control; Left on the first control returns to the row |
| Home / End       | First / last control in the row                                       |
| Up / Down        | Same control in the previous / next visible row, or that row          |
| Other keys       | Handled by the control                                                |

Left and Right reverse in RTL. Collapsing a focused descendant's ancestor
returns focus to that ancestor. Removing a focused node chooses an available parent or
nearby visible node. Closed and disabled descendants are excluded from navigation.

## Data-driven rendering

Keep your own data shape and render it with keyed each blocks and a recursive snippet:

```svelte
<script lang="ts">
	import * as Tree from '@repo/ui/tree';

	type Entry = { id: string; name: string; children?: Entry[] };
	let {
		entries,
		openFile
	}: {
		entries: Entry[];
		openFile: (id: string) => void;
	} = $props();
</script>

{#snippet branch(items: Entry[])}
	{#each items as item (item.id)}
		{#if item.children}
			<Tree.Group id={item.id}>
				<Tree.GroupTrigger>{item.name}</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Border />
					{@render branch(item.children)}
				</Tree.GroupContent>
			</Tree.Group>
		{:else}
			<Tree.Item value={item.id}>
				<Tree.Button onclick={() => openFile(item.id)}>{item.name}</Tree.Button>
			</Tree.Item>
		{/if}
	{/each}
{/snippet}

<Tree.Root aria-label="Files">
	{@render branch(entries)}
</Tree.Root>
```

An empty `children` array still represents a folder. A discriminated union works too;
the tree does not require this example's schema.

## Animation

Content uses CSS height animations. Set `animate={false}` to disable them, or set
`animationClass` to custom CSS animation classes for the open and closed states.
Animation classes are applied only while that group is changing state, so nested
groups do not replay their animations when an ancestor reopens. For example:

```svelte
<Tree.GroupContent
	animationClass="data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out"
	style="--tw-animation-duration: 200ms"
>
	<!-- Items -->
</Tree.GroupContent>
```

Use `animationClass` rather than `class` to replace the animation itself.
For custom height keyframes, `--tree-group-content-height` contains the measured
content height and updates as descendants resize during opening.
`--tree-group-animation-from` contains the starting height, including when an
animation is interrupted.
The previously exposed `transition` prop did not control the CSS animation and has
been replaced by `animationClass`. Reduced-motion preferences disable tree animations.
Closing descendants become inert and unavailable to navigation immediately, even
while their exit animation finishes.
