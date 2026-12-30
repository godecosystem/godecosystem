---
title: 'Navigation Menu'
description: 'Display navigation links and submenus.'
---

## Usage

```svelte
<script lang="ts">
	import * as Menu from '@repo/ui/navigation-menu';
</script>

<Menu.Root aria-label="Main navigation">
	<Menu.List>
		<Menu.Item value="resources">
			<Menu.Trigger>Resources</Menu.Trigger>
			<Menu.Content>
				<Menu.ContentLink href="/guide">Getting started</Menu.ContentLink>
			</Menu.Content>
		</Menu.Item>
		<Menu.Item>
			<Menu.Link href="/about" active>About</Menu.Link>
		</Menu.Item>
	</Menu.List>
</Menu.Root>
```

## Props

### Root

| Property   | Type      | Description                                     | Default |
| ---------- | --------- | ----------------------------------------------- | ------- |
| `viewport` | `boolean` | Set to `false` to render content inline.        | `true`  |
| `value`    | `string`  | Controlled active item; use stable item values. | —       |

### Link

| Property | Type      | Description                    | Default |
| -------- | --------- | ------------------------------ | ------- |
| `active` | `boolean` | Marks the current destination. | —       |

Keep items inside one root and list, and provide an accessible navigation label. Bits UI supplies trigger keyboard behavior and expanded state.
