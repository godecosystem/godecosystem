<script lang="ts">
	import * as CodeBlock from '../../code-block';
	import * as Collapsible from '../../collapsible';
	import * as Example from '../index';

	let disabled = $state(false);
</script>

<Example.Root role="region" aria-label="First example">
	<Example.Preview><button {disabled}>First preview</button></Example.Preview>
	<Example.Controls>
		<button onclick={() => (disabled = !disabled)}>Toggle preview</button>
	</Example.Controls>
	<Example.Source>
		<Collapsible.Root>
			<Collapsible.Trigger>First source</Collapsible.Trigger>
			<Collapsible.Content>
				<CodeBlock.Root>
					<CodeBlock.Content aria-label="First code">
						<CodeBlock.Line code="first source" />
					</CodeBlock.Content>
				</CodeBlock.Root>
			</Collapsible.Content>
		</Collapsible.Root>
	</Example.Source>
</Example.Root>

<Example.Root role="region" aria-label="Second example">
	<Example.Preview><button>Second preview</button></Example.Preview>
	<Example.Source>
		<Collapsible.Root>
			<Collapsible.Trigger>Second source</Collapsible.Trigger>
			<Collapsible.Content>
				<CodeBlock.Root>
					<CodeBlock.Content aria-label="Second code">
						<CodeBlock.Line code="second source" />
					</CodeBlock.Content>
				</CodeBlock.Root>
			</Collapsible.Content>
		</Collapsible.Root>
	</Example.Source>
</Example.Root>
