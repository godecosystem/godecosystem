# Example

Compose a preview with optional controls and source for demonstrations and documentation. These presentational parts do not load examples, highlight code, or manage controls.

## Files

- `example.svelte`, `example-preview.svelte`, `example-controls.svelte`, and `example-source.svelte` provide the layout.
- `index.ts` exports the public API.
- `example.stories.svelte` and `test/` demonstrate and test composition.

## Usage

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as CodeBlock from '@repo/ui/code-block';
	import * as Collapsible from '@repo/ui/collapsible';
	import * as Example from '@repo/ui/example';

	const source = '<Button>Save</Button>';
</script>

<Example.Root>
	<Example.Preview>
		<Button>Save</Button>
	</Example.Preview>
	<Example.Source>
		<Collapsible.Root>
			<Collapsible.Trigger class="px-4 py-3">View source</Collapsible.Trigger>
			<Collapsible.Content>
				<CodeBlock.Root class="rounded-none border-0">
					<CodeBlock.Content aria-label="Example source">
						<CodeBlock.Line code={source} />
					</CodeBlock.Content>
					<CodeBlock.Actions>
						<CodeBlock.CopyButton content={source} />
					</CodeBlock.Actions>
				</CodeBlock.Root>
			</Collapsible.Content>
		</Collapsible.Root>
	</Example.Source>
</Example.Root>
```

Add `Example.Controls` for caller-owned controls. All parts accept native `div` attributes, a merged `class`, children, and a bindable `ref`. The short names `Root`, `Preview`, `Controls`, and `Source` also have `Example`-prefixed exports.

Give each interactive control an accessible name. Use `role="region"` and an accessible name on the root when the example needs a named landmark. `Collapsible` manages its own state and keyboard interaction; its closed content requires JavaScript to open.

For highlighted code, process source outside the component, for example on the server with `getHighlightedLines` from `@repo/utils/code`, and pass the returned tokens to `CodeBlock.Line`. Pass the original source to `CodeBlock.CopyButton`.
