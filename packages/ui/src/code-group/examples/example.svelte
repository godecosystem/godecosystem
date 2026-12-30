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
