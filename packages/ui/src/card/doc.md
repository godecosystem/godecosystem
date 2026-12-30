---
title: 'Card'
description: 'Group related content in a card.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Card from '@repo/ui/card';
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Profile</Card.Title>
		<Card.Description>Manage your details.</Card.Description>
	</Card.Header>
	<Card.Content>Profile content</Card.Content>
	<Card.Footer><Button>Edit profile</Button></Card.Footer>
</Card.Root>
```

## Props

### Card

| Property   | Type                                                | Description                                               | Default |
| ---------- | --------------------------------------------------- | --------------------------------------------------------- | ------- |
| `child`    | `Snippet<[{ props: HTMLAttributes<HTMLElement> }]>` | Renders a custom container using the supplied attributes. | —       |
| `children` | `Snippet`                                           | Content rendered in the default container.                | —       |
| `ref`      | `HTMLElement`                                       | Bindable reference to the default container.              | `null`  |

## Parts

| Part                                         | Purpose                             |
| -------------------------------------------- | ----------------------------------- |
| `Card`                                       | Container for the card.             |
| `CardHeader`, `CardTitle`, `CardDescription` | Heading and supporting description. |
| `CardContent`                                | Main content.                       |
| `CardFooter`                                 | Footer content or actions.          |

Use only the sections needed for the layout; each accepts standard HTML attributes and a `class` for additional styling.
