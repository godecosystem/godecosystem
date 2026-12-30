# Collapsible Component

A component system for creating expandable/collapsible sections controlled by a trigger element.

## Files

- `collapsible.svelte`: Main component that manages the open / closed state
- `collapsible-trigger.svelte`: Button or clickable element that toggles the collapsible state
- `collapsible-content.svelte`: Container for content that expands and collapses
- `index.ts`: Barrel export for easy importing all collapsible components
- `test/collapsible.test.ts` and `test/collapsible.test-fixture.svelte`: Expand and collapse interaction tests

## Usage

```svelte
<script lang="ts">
	import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@repo/ui/collapsible';

	let open = $state(false);
</script>

<Collapsible bind:open>
	<CollapsibleTrigger>Show details</CollapsibleTrigger>
	<CollapsibleContent>Additional details go here.</CollapsibleContent>
</Collapsible>
```

The root's `open` state can be bound or left uncontrolled. Content uses CSS slide
animations by default; replace their classes with `animationClass`, or set it to `""`
to disable them. `collapsibleSlide` remains available for custom Svelte transitions.

Content forwards `forceMount` and `hiddenUntilFound` to Bits UI. `hiddenUntilFound`
defaults to `true` and takes precedence over `forceMount`; set it to `false` to use
`forceMount`. Force-mounted content is not automatically hidden when closed, so
custom compositions must manage its visibility and accessibility.
