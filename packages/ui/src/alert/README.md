# Alert

Compose inline feedback with an optional icon, title, and description.

## Files

- `alert.svelte`: Container, variants, and default alert role
- `alert-header.svelte`: Row for the icon and title
- `alert-title.svelte`: Title text
- `alert-description.svelte`: Description paragraph
- `index.ts`: Public exports
- `alert.stories.svelte`: Variant and composition examples
- `test/alert.test.ts`: Public API and rendering tests
- `test/alert.test-fixture.svelte`: Composed alert fixture

## Usage

```svelte
<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Alert, AlertDescription, AlertHeader, AlertTitle } from '@repo/ui/alert';
</script>

<Alert variant="info" role="status">
	<AlertHeader>
		<InfoIcon aria-hidden="true" />
		<AlertTitle>Information</AlertTitle>
	</AlertHeader>
	<AlertDescription>Your changes will be saved automatically.</AlertDescription>
</Alert>
```

The `variant` defaults to `default`; other options are `info`, `success`, `warning`, and `destructive`. The barrel also exports the short names `Root`, `Header`, `Title`, and `Description`, as well as `alertVariants` and the `AlertVariant` type.

Each part accepts HTML attributes, a `class`, and a bindable `ref`. Put decorative icons in the header with `aria-hidden="true"`; icons without an explicit size class default to size 4.

The container defaults to `role="alert"` for urgent, dynamically announced messages. Use `role="status"` for non-urgent updates or `role="region"` with an accessible label for static content. Do not rely on color or an icon alone to convey the message.
