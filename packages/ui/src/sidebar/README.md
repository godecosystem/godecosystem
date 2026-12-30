# Sidebar

A composable sidebar for navigation with collapsible groups, optional tooltips, and an optional persisted open state.

## Files

- `index.ts` exports the sidebar components, variants, and variant types.
- `sidebar-provider.svelte` and `sidebar-context.svelte.ts` manage the sidebar's open state and keyboard shortcut.
- `sidebar.svelte`, `sidebar-container.svelte`, `sidebar-scroller.svelte`, and `sidebar-content.svelte` provide the navigation shell.
- `sidebar-header.svelte`, `sidebar-footer.svelte`, and `sidebar-section-variants.ts` provide sticky sections and their styling.
- `sidebar-group.svelte`, `sidebar-group-label.svelte`, and `sidebar-group-collapsible-context.svelte.ts` provide optional collapsible groups.
- `sidebar-menu.svelte`, `sidebar-menu-item.svelte`, and `sidebar-menu-button.svelte` compose navigation items.
- `sidebar-trigger.svelte` toggles the sidebar.
- `sidebar.stories.svelte` and `test/` demonstrate and test the public components.

## Usage

```svelte
<script lang="ts">
	import {
		Sidebar,
		SidebarContainer,
		SidebarContent,
		SidebarGroup,
		SidebarGroupLabel,
		SidebarMenu,
		SidebarMenuButton,
		SidebarMenuItem,
		SidebarProvider,
		SidebarScroller,
		SidebarTrigger
	} from '@repo/ui/sidebar';
	import { TooltipProvider } from '@repo/ui/tooltip';
</script>

<TooltipProvider>
	<SidebarProvider storage="localStorage" storageKey="navigation-open">
		<Sidebar>
			<SidebarScroller>
				<SidebarContainer>
					<SidebarContent>
						<SidebarGroup collapsible>
							<SidebarGroupLabel>Navigation</SidebarGroupLabel>
							<SidebarMenu>
								<SidebarMenuItem>
									<SidebarMenuButton href="/" tooltipContent="Home"
										>Home</SidebarMenuButton
									>
								</SidebarMenuItem>
							</SidebarMenu>
						</SidebarGroup>
					</SidebarContent>
				</SidebarContainer>
			</SidebarScroller>
		</Sidebar>
		<SidebarTrigger />
	</SidebarProvider>
</TooltipProvider>
```

`SidebarProvider` defaults to an open, collapsible sidebar without persistence. Bind `open` to control it, set `collapsible={false}` to disable toggling, or choose `storage="localStorage"` or `storage="cookie"` with a `storageKey` to restore and persist changes. The trigger and `Ctrl+\` (Windows/Linux) or `Cmd+\` (macOS) toggle the sidebar without conflicting with bold formatting. The shortcut ignores events already handled by a descendant and combinations with Alt or Shift. Set `keyboardShortcuts={false}` when an app-level shortcut manager owns the binding. A tooltip provider is required for the trigger and menu button tooltips.

`SidebarMenu` and `SidebarGroupLabel` do not require a group. Without one, they render without collapsible behavior. `SidebarMenu` inside a collapsible group normally wraps its list in `CollapsibleContent`. For nested navigation, place a child `SidebarMenu` inside its parent `SidebarMenuItem`; set `disableCollapsible` on descendant menus so they render nested lists without adding more content wrappers. When a parent should own the only content boundary, wrap the subtree once in `CollapsibleContent` and set `disableCollapsible` on its menu.

`SidebarHeader`, `SidebarContent`, and `SidebarFooter` accept an optional `child` snippet to render their attributes on a custom element. The snippet receives `props` for spreading onto that element and `children` for rendering the section's regular content inside it:

```svelte
<SidebarContent>
	{#snippet child({ props, children })}
		<nav {...props} aria-label="Main navigation">
			{@render children?.()}
		</nav>
	{/snippet}
	<SidebarMenu>
		<!-- Navigation items -->
	</SidebarMenu>
</SidebarContent>
```

Without a `child` snippet, each section keeps its default `div` element.

`SidebarTrigger` accepts button `variant` and `size` props, defaulting to `ghost` and `icon`, as well as button attributes such as `disabled`, `class`, and `onclick`. Its tooltip defaults to "Close Sidebar" or "Open Sidebar". Override it with a snippet that receives the current sidebar state:

```svelte
<SidebarTrigger variant="outline" size="icon-sm">
	{#snippet tooltipContent({ open })}
		{open ? 'Collapse Sidebar' : 'Expand Sidebar'}
	{/snippet}
</SidebarTrigger>
```

For a custom button or icons, provide a `trigger` snippet. Spread its `props` onto the interactive element to preserve the tooltip, accessible name, disabled state, and toggle behavior. The snippet also receives the current `open` state:

```svelte
<SidebarTrigger variant="outline" size="sm">
	{#snippet trigger({ props, open })}
		<button type="button" {...props}>{open ? 'Collapse' : 'Expand'}</button>
	{/snippet}
</SidebarTrigger>
```

`Sidebar` accepts `side="left"` (the default) or `side="right"`. Header and footer sections accept `variant="background"` (the default) or `variant="card"`; they render a fade when no children are supplied. A menu or group label can be used without a group. A group can set `collapsible` and bind `open`; `SidebarGroupLabel` is its toggle and supports `hasActive`. Menu buttons support `href`, `isActive`, `tooltipContent`, `tooltipContentProps`, and a custom `child` snippet. The menu button variant and size currently each have a `default` option. Components merge consumer classes with their defaults using `cn`.
