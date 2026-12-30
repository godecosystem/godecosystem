<script lang="ts">
	import * as CodeBlock from '../index';

	let {
		timeout = 3000,
		oncopyclick
	}: { timeout?: number; oncopyclick?: (event: MouseEvent) => void } = $props();

	let wrapped = $state(false);
	const source = 'const x = 1;\n\nconsole.log(x);';
</script>

<CodeBlock.Root>
	<CodeBlock.Header>
		<CodeBlock.Title id="filename">example.ts</CodeBlock.Title>
		<CodeBlock.Actions>
			<CodeBlock.WrapButton bind:pressed={wrapped} />
			<CodeBlock.CopyButton content={source} {timeout} onclick={oncopyclick} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content wrap={wrapped} lineNumbers startLine={42} aria-labelledby="filename">
		<CodeBlock.Line code={[{ content: 'const', class: 'keyword' }, { content: ' x = 1;' }]} />
		<CodeBlock.Line code="" />
		<CodeBlock.Line variant="added" code="console.log(x);" />
	</CodeBlock.Content>
	<CodeBlock.Caption>Example</CodeBlock.Caption>
</CodeBlock.Root>
