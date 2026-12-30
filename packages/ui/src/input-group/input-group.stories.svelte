<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as InputGroup from './';
	import { Root as InputGroupRoot } from './';

	const sizes = ['xs', 'sm', 'icon-xs', 'icon-sm'] as const;

	const { Story } = defineMeta({
		title: 'UI/Input Group',
		component: InputGroupRoot,
		tags: ['autodocs']
	});
</script>

<Story name="Inline addons" asChild>
	<InputGroup.Root class="max-w-sm">
		<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
		<InputGroup.Input aria-label="Website" placeholder="example.com" />
		<InputGroup.Addon align="inline-end">
			<InputGroup.Button size="xs">Copy</InputGroup.Button>
		</InputGroup.Addon>
	</InputGroup.Root>
</Story>

<Story name="Block addons and textarea" asChild>
	<InputGroup.Root class="max-w-sm">
		<InputGroup.Addon align="block-start"
			><InputGroup.Text>Summary</InputGroup.Text></InputGroup.Addon
		>
		<InputGroup.Textarea aria-label="Summary" placeholder="Write a summary..." />
		<InputGroup.Addon align="block-end"
			><InputGroup.Button size="sm">Save</InputGroup.Button></InputGroup.Addon
		>
	</InputGroup.Root>
</Story>

<Story name="Disabled and invalid" asChild>
	<div class="grid max-w-sm gap-4">
		<InputGroup.Root><InputGroup.Input aria-label="Disabled" disabled /></InputGroup.Root>
		<InputGroup.Root
			><InputGroup.Input aria-label="Invalid" aria-invalid="true" /></InputGroup.Root
		>
	</div>
</Story>

<Story name="Button sizes" asChild>
	<div class="grid max-w-sm gap-4">
		{#each sizes as size (size)}
			<InputGroup.Root>
				<InputGroup.Input aria-label={`Input ${size}`} />
				<InputGroup.Addon align="inline-end">
					<InputGroup.Button {size} aria-label={`Action ${size}`}>+</InputGroup.Button>
				</InputGroup.Addon>
			</InputGroup.Root>
		{/each}
	</div>
</Story>
