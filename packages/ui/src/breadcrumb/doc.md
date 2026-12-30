---
title: 'Breadcrumb'
description: 'Show the current page within a navigation path.'
---

## Usage

```svelte
<script lang="ts">
	import * as Breadcrumb from '@repo/ui/breadcrumb';
</script>

<Breadcrumb.Root>
	<Breadcrumb.List>
		<Breadcrumb.Item>
			<Breadcrumb.Link href="/">Home</Breadcrumb.Link>
		</Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item>
			<Breadcrumb.Link href="/components">Components</Breadcrumb.Link>
		</Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item>
			<Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
		</Breadcrumb.Item>
	</Breadcrumb.List>
</Breadcrumb.Root>
```

## Props

### Link

| Property | Type                                         | Description                                          | Default |
| -------- | -------------------------------------------- | ---------------------------------------------------- | ------- |
| `href`   | `string`                                     | Link destination.                                    | —       |
| `child`  | `Snippet<[{ props: HTMLAnchorAttributes }]>` | Renders a custom link using the supplied attributes. | —       |

## Ellipsis dropdown

`Ellipsis` is a decorative icon, not a button. Compose it with a dropdown trigger to make collapsed ancestors available. Give the button an accessible name because the ellipsis is hidden from assistive technology.

```svelte
<script lang="ts">
	import * as Breadcrumb from '@repo/ui/breadcrumb';
	import { Button } from '@repo/ui/button';
	import * as DropdownMenu from '@repo/ui/dropdown-menu';
</script>

<Breadcrumb.Root>
	<Breadcrumb.List>
		<Breadcrumb.Item>
			<Breadcrumb.Link href="/">Home</Breadcrumb.Link>
		</Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon-sm"
							aria-label="Show collapsed breadcrumbs"
						>
							<Breadcrumb.Ellipsis />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.Link href="/docs">Documentation</DropdownMenu.Link>
					<DropdownMenu.Link href="/docs/components">Components</DropdownMenu.Link>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item>
			<Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
		</Breadcrumb.Item>
	</Breadcrumb.List>
</Breadcrumb.Root>
```

Replace these example URLs with routes owned by your app. See the [dropdown menu guide](../dropdown-menu) for the menu composition.

## Parts and customization

| Export                              | Purpose                                                    |
| ----------------------------------- | ---------------------------------------------------------- |
| `Root` / `Breadcrumb`               | Navigation landmark; defaults to `aria-label="breadcrumb"` |
| `List` / `BreadcrumbList`           | Ordered, wrapping list                                     |
| `Item` / `BreadcrumbItem`           | List item containing a link, current page, or dropdown     |
| `Link` / `BreadcrumbLink`           | Anchor with an optional `child({ props })` snippet         |
| `Page` / `BreadcrumbPage`           | Non-interactive current page with `aria-current="page"`    |
| `Separator` / `BreadcrumbSeparator` | Decorative chevron; pass children to replace the icon      |
| `Ellipsis` / `BreadcrumbEllipsis`   | Decorative collapsed-path indicator                        |

Parts accept `class`, native element attributes, and a bindable `ref`. `Link` renders an anchor and accepts anchor attributes; when using its `child` snippet for a router link, spread `props` onto the link to preserve its href, styling, and attributes. The custom child owns its element reference.

Override the root's `aria-label` when multiple breadcrumb landmarks need distinct names. Keep separators between items, and use `Page` rather than a link for the current location. Collapsing ancestors is explicit composition, not automatic overflow detection.

The Storybook stories demonstrate the default trail, an ellipsis dropdown, a custom separator, and wrapping in a narrow container.
