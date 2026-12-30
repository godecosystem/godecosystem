<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Button } from '../button';
	import * as CodeBlock from '../code-block';
	import * as Collapsible from '../collapsible';
	import { Switch } from '../switch';
	import * as Example from './';

	const { Story } = defineMeta({
		title: 'UI/Example',
		component: Example.Root,
		tags: ['autodocs']
	});

	const source = '<Button>Save</Button>';
	const controlledSource = '<Button {disabled}>Save</Button>';
</script>

<script lang="ts">
	let disabled = $state(false);
</script>

<Story name="Preview and source">
	<Example.Root class="max-w-2xl">
		<Example.Preview>
			<Button>Save</Button>
		</Example.Preview>
		<Example.Source>
			<Collapsible.Root>
				<Collapsible.Trigger class="hover:bg-muted w-full px-4 py-3 text-left text-sm">
					View source
				</Collapsible.Trigger>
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
</Story>

<Story name="With controls">
	<Example.Root class="max-w-2xl">
		<Example.Preview>
			<Button {disabled}>Save</Button>
		</Example.Preview>
		<Example.Controls>
			<Switch bind:checked={disabled} aria-label="Disable button" />
			<span>Disable button</span>
		</Example.Controls>
		<Example.Source>
			<Collapsible.Root>
				<Collapsible.Trigger class="hover:bg-muted w-full px-4 py-3 text-left text-sm">
					View source
				</Collapsible.Trigger>
				<Collapsible.Content>
					<CodeBlock.Root class="rounded-none border-0">
						<CodeBlock.Content aria-label="Example source">
							<CodeBlock.Line code={controlledSource} />
						</CodeBlock.Content>
						<CodeBlock.Actions>
							<CodeBlock.CopyButton content={controlledSource} />
						</CodeBlock.Actions>
					</CodeBlock.Root>
				</Collapsible.Content>
			</Collapsible.Root>
		</Example.Source>
	</Example.Root>
</Story>
