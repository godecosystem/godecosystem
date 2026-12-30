# Dropdown Menu

A contextual menu built on Bits UI primitives. It supports actions, links, checkboxes, labels, separators, groups, and nested submenus.

## Usage

`Content` provides the portal, positioning, menu semantics, and scrolling. `SubContent` does the same for submenus. Optional `Header` and `Footer` organize content and scroll with the other items.

```svelte
<script lang="ts">
	import * as Dropdown from '@repo/ui/dropdown-menu';
</script>

<Dropdown.Root>
	<Dropdown.Trigger>Open menu</Dropdown.Trigger>
	<Dropdown.Content class="max-h-80 w-64" align="end">
		<Dropdown.Header>
			<Dropdown.Label>Account</Dropdown.Label>
		</Dropdown.Header>
		<Dropdown.Item>Edit</Dropdown.Item>
		<Dropdown.Sub>
			<Dropdown.SubTrigger>More actions</Dropdown.SubTrigger>
			<Dropdown.SubContent>
				<Dropdown.Item>Duplicate</Dropdown.Item>
			</Dropdown.SubContent>
		</Dropdown.Sub>
		<Dropdown.Footer>
			<Dropdown.Separator />
			<Dropdown.Item variant="destructive">Sign out</Dropdown.Item>
		</Dropdown.Footer>
	</Dropdown.Content>
</Dropdown.Root>
```

Menus and submenus are limited by their available viewport height and scroll when needed. Set a smaller `max-h-*` on `Content` or `SubContent` to impose a custom limit.

## Props and custom rendering

- `Content` accepts Bits UI `ContentProps` and `portalProps`. Defaults: `sideOffset={4}` and `collisionPadding={12}`.
- `SubContent` accepts Bits UI `SubContentProps` and `portalProps`. Defaults: `sideOffset={12}` and `collisionPadding={12}`.
- Both content components accept bindable `ref`, positioning and focus callbacks, `forceMount`, and a `child({ props, wrapperProps, open })` snippet. For custom rendering, spread `wrapperProps` onto an unstyled positioning div and `props` onto the menu element inside it.
- `Header` and `Footer` accept div attributes, a bindable `ref`, `class`, and `children`.
- `Link` requires `href`, accepts anchor `target` and `rel` attributes, and uses the same variant type as `Item` (`default` or `destructive`). It does not accept `inset`; use `class` for custom padding.

## Migration

Replace `Container` with `Content`, and `SubContainer` with `SubContent`. Remove `Scroller` and the old inner `Content` wrappers; move their children directly into the floating content. Move any inner content styling to the floating content. Headers and footers no longer stick or provide gradient fades.

## Files

- `dropdown-menu.svelte` and `dropdown-menu-trigger.svelte`: Menu state and trigger.
- `dropdown-menu-content.svelte` and `dropdown-menu-sub-content.svelte`: Floating, scrollable menu surfaces.
- `dropdown-menu-header.svelte` and `dropdown-menu-footer.svelte`: Optional content sections.
- `dropdown-menu-item.svelte`, `dropdown-menu-link.svelte`, and `dropdown-menu-checkbox-item.svelte`: Menu actions and options.
- `dropdown-menu-label.svelte`, `dropdown-menu-group.svelte`, and `dropdown-menu-separator.svelte`: Labels and grouping.
- `dropdown-menu-sub.svelte` and `dropdown-menu-sub-trigger.svelte`: Nested submenu state and trigger.
- `dropdown-menu.stories.svelte` and `test/`: Examples and interaction tests.
- `index.ts`: Public exports.

## Variants and accessibility

`Item` and `Link` support `default` and `destructive` variants. `CheckboxItem` supports checked and indeterminate states and can place its indicator at either side. Bits UI provides keyboard navigation, focus management, and menu semantics; use a descriptive trigger and keep nested menus inside their parent root.
