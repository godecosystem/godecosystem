<script lang="ts">
	import * as CodeBlock from '@repo/ui/code-block';
	let wrapped = $state(false);

	const data = {
		lines: [
			[
				{ content: 'let', class: 'text-primary' },
				{ content: ' test = ' },
				{ content: "'hello world'", class: 'text-success' },
				{ content: ';' }
			]
		]
	};
	const source = data.lines.map((line) => line.map((token) => token.content).join('')).join('\n');
</script>

<CodeBlock.Root data-language="typescript" data-filename="example.ts">
	<CodeBlock.Header>
		<span id="example-title">example.ts</span>
		<CodeBlock.Actions>
			<CodeBlock.WrapButton bind:pressed={wrapped} />
			<CodeBlock.CopyButton content={source} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content wrap={wrapped} lineNumbers startLine={1} aria-labelledby="example-title">
		{#each data.lines as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
	<CodeBlock.Caption>Declares a greeting.</CodeBlock.Caption>
</CodeBlock.Root>
