---
title: 'Dropdown Menu'
description: 'Show a menu of actions and links.'
---

## Usage

`Content` provides the portal, positioning, menu semantics, and scrolling. `SubContent` does the same for submenus. Optional `Header` and `Footer` organize content and scroll with the other items.

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Dropdown from '@repo/ui/dropdown-menu';
</script>

<Dropdown.Root>
	<Dropdown.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open menu</Button>
		{/snippet}
	</Dropdown.Trigger>
	<Dropdown.Content align="end">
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

### Content

| Property           | Type                                                                             | Description                | Default |
| ------------------ | -------------------------------------------------------------------------------- | -------------------------- | ------- |
| `sideOffset`       | `number`                                                                         | Floating-menu positioning. | `4`     |
| `collisionPadding` | `number \| Partial<Record<Side, number>>`                                        | Floating-menu positioning. | `12`    |
| `portalProps`      | `ComponentProps<typeof import('@repo/ui/dropdown-menu').Content>['portalProps']` | Props for the portal.      | —       |
| `child`            | `ComponentProps<typeof import('@repo/ui/dropdown-menu').Content>['child']`       | Custom rendering snippet.  | —       |

### SubContent

| Property           | Type                                                                                | Description               | Default |
| ------------------ | ----------------------------------------------------------------------------------- | ------------------------- | ------- |
| `sideOffset`       | `number`                                                                            | Submenu positioning.      | `12`    |
| `collisionPadding` | `number \| Partial<Record<Side, number>>`                                           | Submenu positioning.      | `12`    |
| `portalProps`      | `ComponentProps<typeof import('@repo/ui/dropdown-menu').SubContent>['portalProps']` | Props for the portal.     | —       |
| `child`            | `ComponentProps<typeof import('@repo/ui/dropdown-menu').SubContent>['child']`       | Custom rendering snippet. | —       |

### Item

| Property  | Type                         | Description          | Default   |
| --------- | ---------------------------- | -------------------- | --------- |
| `variant` | `'default' \| 'destructive'` | Visual style preset. | `default` |

### Link

| Property  | Type                         | Description          | Default   |
| --------- | ---------------------------- | -------------------- | --------- |
| `variant` | `'default' \| 'destructive'` | Visual style preset. | `default` |
| `href`    | `string`                     | Link destination.    | Required  |

- `Content` and `SubContent` also accept the corresponding Bits UI content props, including bindable `ref`, `forceMount`, positioning and focus callbacks.
- `Header` and `Footer` accept div attributes, a bindable `ref`, `class`, and `children`.
- `Link` requires `href` and uses the same variant type as `Item` (`default` or `destructive`). It does not accept `inset`; use `class` for custom padding.
- For a custom `child({ props, wrapperProps, open })` snippet, spread `wrapperProps` onto an unstyled positioning div and `props` onto the menu element inside it.

## Migration

Replace `Container` with `Content`, and `SubContainer` with `SubContent`. Remove `Scroller` and the old inner `Content` wrappers; move their children directly into the floating content. Move any inner content styling to the floating content. Headers and footers no longer stick or provide gradient fades.

## Variants and accessibility

`Item` and `Link` support `default` and `destructive` variants. `CheckboxItem` supports checked and indeterminate states and can place its indicator at either side. Bits UI provides keyboard navigation, focus management, and menu semantics; use a descriptive trigger and keep nested menus inside their parent root.
