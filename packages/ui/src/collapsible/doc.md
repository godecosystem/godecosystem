---
title: 'Collapsible'
description: 'Show or hide content with a trigger.'
---

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Collapsible from '@repo/ui/collapsible';

	let open = $state(false);
</script>

<Collapsible.Root bind:open>
	<Collapsible.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Show details</Button>
		{/snippet}
	</Collapsible.Trigger>
	<Collapsible.Content>Additional details go here.</Collapsible.Content>
</Collapsible.Root>
```

## Props

### Collapsible

| Property | Type      | Description                                         | Default |
| -------- | --------- | --------------------------------------------------- | ------- |
| `open`   | `boolean` | Bindable open state; can also be left uncontrolled. | —       |

Content uses CSS slide animations by default. Replace their classes with `animationClass`,
or set it to `""` to disable them. `collapsibleSlide` is also exported for custom Svelte
transitions. Other props are forwarded to Bits UI.

`hiddenUntilFound` defaults to `true` and takes precedence over `forceMount`; set it
to `false` to use `forceMount`. Force-mounted content is not automatically hidden
when closed, so custom compositions must manage its visibility and accessibility.
