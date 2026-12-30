# Navigation Menu Component

A navigational menu component system built on bits-ui primitives with support for submenus, active states, and collision-aware positioning.

## Files

- `navigation-menu.svelte`: Root component that manages the overall menu state and optional viewport. Accepts tooltip-style placement props (`anchor` (`trigger` follows the active trigger, `list` keeps the popup anchored to the whole trigger list so only the arrow moves), `side`, `sideOffset`, `align`, `alignOffset`, `collisionPadding`, `arrowPadding`, `showArrow`, `arrowClasses`) that are forwarded to the viewport
- `navigation-menu-list.svelte`: Container for menu items
- `navigation-menu-item.svelte`: Wrapper for individual menu item
- `navigation-menu-trigger.svelte`: Item that opens a submenu, with trailing chevron icon and styling variants
- `navigation-menu-link.svelte`: Navigation link with active state styling
- `navigation-menu-content.svelte`: Content panel for menu items with motion-based animations
- `navigation-menu-content-link.svelte`: Link within navigation content with active state styling
- `navigation-menu-viewport.svelte`: Floating UI positioner anchored to the active trigger. Keeps the popup inside the window (`collisionPadding`), slides between triggers, and renders an arrow that stays flush with the popup and points at the trigger. The popup is clamped to the space available on its side; that inner space is exposed as `--navigation-menu-available-width`/`--navigation-menu-available-height`. Content is capped to that width and scrolls vertically (in an inner `navigation-menu-content-scroll` wrapper) when taller than the window, so give each content its own preferred width (for example `w-lg`, or `w-max max-w-lg` to shrink-wrap). The arrow is offset by percentages of its own size, so `arrowClasses="size-4"` stays flush
- `navigation-menu-context.svelte.ts`: Shared root context and placement prop types
- `index.ts`: Barrel export for easy importing all navigation menu components
- `navigation-menu.stories.svelte`: composition and positioning examples
- `test/`: submenu interaction and active-link tests

## Usage

```svelte
<script lang="ts">
	import * as Menu from '@repo/ui/navigation-menu';
</script>

<Menu.Root aria-label="Main navigation">
	<Menu.List>
		<Menu.Item value="resources">
			<Menu.Trigger>Resources</Menu.Trigger>
			<Menu.Content class="w-64">
				<Menu.ContentLink href="/guide">Getting started</Menu.ContentLink>
			</Menu.Content>
		</Menu.Item>
		<Menu.Item>
			<Menu.Link href="/about" active>About</Menu.Link>
		</Menu.Item>
	</Menu.List>
</Menu.Root>
```

Keep items inside one root and list. The root manages the viewport by default; set
`viewport={false}` for inline content. Use stable item values for controlled `value`
bindings. Set `active` on the current destination and provide an accessible navigation
label. Bits UI supplies trigger keyboard behavior and expanded state.
