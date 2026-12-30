---
title: 'Alert'
description: 'Compose inline feedback with an optional icon, title, and description.'
---

## Usage

```svelte
<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import * as Alert from '@repo/ui/alert';
</script>

<Alert.Root variant="info" role="status">
	<Alert.Header>
		<InfoIcon aria-hidden="true" />
		<Alert.Title>Information</Alert.Title>
	</Alert.Header>
	<Alert.Description>Your changes will be saved automatically.</Alert.Description>
</Alert.Root>
```

## Props

| Property  | Type           | Description                                                                                         | Default   |
| --------- | -------------- | --------------------------------------------------------------------------------------------------- | --------- |
| `variant` | `AlertVariant` | Visual style preset.                                                                                | `default` |
| `role`    | `AriaRole`     | Announcement semantics; use `status` for non-urgent updates or `region` for labeled static content. | `alert`   |

The barrel also exports the short names `Root`, `Header`, `Title`, and `Description`, as well as `alertVariants` and the `AlertVariant` type.

Each part accepts HTML attributes, a `class`, and a bindable `ref`. Put decorative icons in the header with `aria-hidden="true"`; icons without an explicit size class default to size 4.

Do not rely on color or an icon alone to convey the message.
