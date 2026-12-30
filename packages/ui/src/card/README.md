# Card Component

A multi-part component system for building card layouts with header, content, and footer sections.

## Files

- `card.svelte`: Main card container component that wraps the entire card
- `card-header.svelte`: Header section composition (typically contains title and description)
- `card-title.svelte`: Title text for the card header
- `card-description.svelte`: Descriptive text for the card header
- `card-content.svelte`: Main content area of the card
- `card-footer.svelte`: Footer section (typically contains action buttons)
- `index.ts`: Barrel export for easy importing all card components
- `test/card.test.ts`: Card section rendering tests

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from '@repo/ui/card';
</script>

<Card>
	<CardHeader>
		<CardTitle>Profile</CardTitle>
		<CardDescription>Manage your details.</CardDescription>
	</CardHeader>
	<CardContent>Profile content</CardContent>
	<CardFooter><Button>Edit profile</Button></CardFooter>
</Card>
```

Use only the sections needed for the layout; each accepts standard HTML attributes and a `class` for additional styling.
