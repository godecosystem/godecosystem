# Tabs

Accessible tabbed panels built on Bits UI, with an optional decorative indicator.

## Files

- `index.ts` - public component exports.
- `tabs.svelte` - root with bindable selected `value` and manual activation by default.
- `tabs-list.svelte` and `tabs-trigger.svelte` - tab list and selectable triggers.
- `tabs-content.svelte` - associated panels, kept mounted and hidden when inactive.
- `tabs-indicator.svelte` and `tabs.css` - decorative active-tab indicator using CSS anchors where supported.
- `tabs.stories.svelte` - default, indicator-free, and custom-indicator examples.
- `test/` - composition and indicator tests.

## Usage

```svelte
<script lang="ts">
	import * as Tabs from '@repo/ui/tabs';

	let value = $state('blocks');
</script>

<Tabs.Root bind:value>
	<Tabs.List aria-label="Editor options" showIndicator>
		<Tabs.Trigger value="blocks">Blocks</Tabs.Trigger>
		<Tabs.Trigger value="properties">Properties</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="blocks">Available blocks</Tabs.Content>
	<Tabs.Content value="properties">Selected block properties</Tabs.Content>
</Tabs.Root>
```

Arrow keys move focus between triggers. Manual activation requires Enter or Space to select the focused tab; pass `activationMode="automatic"` to activate on focus. Each trigger and content panel must have matching values. Inactive panels retain their DOM and input state but are hidden.

`List` accepts `showIndicator`, which defaults to `false`. For a custom indicator, omit that option and compose `Tabs.Indicator` manually; it accepts native div attributes and `class` overrides. The indicator is decorative, not a content panel. Where CSS anchors are unavailable, it stays hidden and active-trigger styling remains visible.
