# Code Group

Accessible tabs for switching between related code examples.

## Files

- `index.ts` - public component exports.
- `code-group.svelte` - root with bindable selected `value` and optional shared context.
- `code-group-list.svelte` and `code-group-trigger.svelte` - tab list and selectable language tabs.
- `code-group-content.svelte` - the panel associated with a language tab.
- `code-group-indicator.svelte` - decorative active-tab indicator with code-group styling.
- `code-group.stories.svelte` - syntax-highlighted examples composed with Code Block.
- `test/` - composition, selection, and persistence tests.

## Usage

```svelte
<script lang="ts">
	import * as CodeBlock from '@repo/ui/code-block';
	import * as CodeGroup from '@repo/ui/code-group';

	let language = $state('typescript');
</script>

<CodeGroup.Root bind:value={language}>
	<CodeGroup.List aria-label="Code examples" showIndicator>
		<CodeGroup.Trigger value="typescript">TypeScript</CodeGroup.Trigger>
		<CodeGroup.Trigger value="javascript">JavaScript</CodeGroup.Trigger>
	</CodeGroup.List>
	<CodeGroup.Content value="typescript">
		<CodeBlock.Root data-language="typescript">
			<CodeBlock.Content aria-label="TypeScript example">
				<CodeBlock.Line code="const answer: number = 42;" />
			</CodeBlock.Content>
		</CodeBlock.Root>
	</CodeGroup.Content>
	<CodeGroup.Content value="javascript">
		<CodeBlock.Root data-language="javascript">
			<CodeBlock.Content aria-label="JavaScript example">
				<CodeBlock.Line code="const answer = 42;" />
			</CodeBlock.Content>
		</CodeBlock.Root>
	</CodeGroup.Content>
</CodeGroup.Root>
```

The root forwards Tabs root props, including `value`, `bind:value`, and `activationMode`. Each trigger and content panel must use the same value. Arrow keys move focus; manual activation selects a tab with Enter or Space.

Set `showIndicator` on `List` to display the decorative active-tab indicator. It defaults to `false`; where CSS anchors are unavailable, active-trigger styling remains visible instead. For custom styling, omit `showIndicator` and compose `CodeGroup.Indicator` inside `List`.

Pass `contextId` to read and update a matching `SharedValueContext` created by an ancestor. Set `storage` to `'localStorage'` or `'cookie'` to persist its initial and subsequent values; it defaults to `false`.

```svelte
<script lang="ts">
	import { createSharedValueContext } from '@repo/ui/shared-value-context.svelte';

	createSharedValueContext({
		id: 'example-code',
		initialValue: 'typescript',
		storage: 'localStorage'
	});
</script>

<CodeGroup.Root contextId="example-code">
	<!-- code-group composition -->
</CodeGroup.Root>
```

See [`shared-value-context.svelte.ts`](../shared-value-context.svelte.ts) for the context helper.

## Styling and Accessibility

`Root`, `List`, `Trigger`, and `Content` forward the underlying Bits UI props and accept merged `class` values. `Indicator` accepts native div attributes and a merged `class`. Give `List` an accessible name with `aria-label` or `aria-labelledby`. Keep the code block inside its matching `Content` panel.
