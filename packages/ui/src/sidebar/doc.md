---
title: 'Sidebar'
description: 'A composable sidebar for navigation with collapsible groups, optional tooltips, and an optional persisted open state.'
---

## Usage

```svelte
<script lang="ts">
	import HomeIcon from '@lucide/svelte/icons/house';
	import * as Sidebar from '@repo/ui/sidebar';
	import { TooltipProvider } from '@repo/ui/tooltip';
</script>

<TooltipProvider>
	<Sidebar.Provider>
		<Sidebar.Root>
			<Sidebar.Scroller>
				<Sidebar.Container>
					<Sidebar.Content>
						<Sidebar.Group collapsible>
							<Sidebar.GroupLabel>Navigation</Sidebar.GroupLabel>
							<Sidebar.Menu>
								<Sidebar.MenuItem>
									<Sidebar.MenuButton
										href="/"
										tooltipContent="Home"
										aria-label="Home"
									>
										<HomeIcon aria-hidden="true" />
										<span>Home</span>
									</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							</Sidebar.Menu>
						</Sidebar.Group>
					</Sidebar.Content>
				</Sidebar.Container>
			</Sidebar.Scroller>
		</Sidebar.Root>
		<Sidebar.Trigger />
	</Sidebar.Provider>
</TooltipProvider>
```

## Props

### SidebarProvider

| Property            | Type                                  | Description                                                   | Default |
| ------------------- | ------------------------------------- | ------------------------------------------------------------- | ------- |
| `open`              | `boolean`                             | Bindable sidebar state.                                       | `true`  |
| `collapsible`       | `boolean`                             | Enables toggling.                                             | `true`  |
| `storage`           | `'localStorage' \| 'cookie' \| false` | Choose `localStorage` or `cookie` and a key to persist state. | `false` |
| `storageKey`        | `string`                              | Choose `localStorage` or `cookie` and a key to persist state. | —       |
| `keyboardShortcuts` | `boolean`                             | Set to `false` to disable the built-in shortcut.              | `true`  |

### Sidebar

| Property | Type                | Description   | Default |
| -------- | ------------------- | ------------- | ------- |
| `side`   | `'left' \| 'right'` | Sidebar edge. | `left`  |

### SidebarGroup

| Property      | Type      | Description                               | Default |
| ------------- | --------- | ----------------------------------------- | ------- |
| `collapsible` | `boolean` | Enable group toggling and bind its state. | `false` |
| `open`        | `boolean` | Enable group toggling and bind its state. | `true`  |

### SidebarMenuButton

| Property   | Type      | Description                        | Default |
| ---------- | --------- | ---------------------------------- | ------- |
| `href`     | `string`  | Link destination and active state. | —       |
| `isActive` | `boolean` | Link destination and active state. | —       |

The trigger and `Ctrl+\` (Windows/Linux) or `Cmd+\` (macOS) toggle the sidebar without conflicting with bold formatting. The shortcut ignores events already handled by a descendant and combinations with Alt or Shift. A tooltip provider is required for the trigger and menu button tooltips.

`SidebarMenu` inside a collapsible group normally wraps its list in `CollapsibleContent`. For nested navigation, place a child `SidebarMenu` inside its parent `SidebarMenuItem`; set `disableCollapsible` on descendant menus so they render nested lists without adding more content wrappers. When a parent should own the only content boundary, wrap the subtree once in `CollapsibleContent` and set `disableCollapsible` on its menu.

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
