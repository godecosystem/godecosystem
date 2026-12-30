<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { SearchDialogContent, SearchDialogProvider, SearchDialogTriggerDesktop } from './';

	const { Story } = defineMeta({
		title: 'UI/SearchDialog',
		component: SearchDialogProvider,
		tags: ['autodocs']
	});
</script>

<Story
	name="default"
	args={{
		groups: [
			{
				title: 'Results',
				items: [
					{ href: '#result-1', title: 'Result 1', description: 'First result' },
					{ href: '#result-2', title: 'Result 2', description: 'Second result' }
				]
			}
		]
	}}
>
	<SearchDialogTriggerDesktop />
	<SearchDialogContent />
</Story>

<Story
	name="Nested groups"
	args={{
		groups: [
			{
				id: 'documents',
				title: 'Documents',
				items: [],
				subGroups: [
					{
						id: 'resumes',
						title: 'Resumes',
						associatedItem: {
							href: '#resumes',
							title: 'Resumes',
							description: 'Manage your resumes'
						},
						items: [
							{
								href: '#resume-templates',
								title: 'Templates',
								description: 'Browse resume templates'
							}
						]
					}
				]
			}
		]
	}}
>
	<SearchDialogTriggerDesktop />
	<SearchDialogContent />
</Story>

<Story
	name="Custom description length"
	args={{
		stripContent: { totalCharacters: 40, trailingCharacters: '...' },
		groups: [
			{
				title: 'Documentation',
				items: [
					{
						href: '#configuration',
						title: 'Configuration',
						description:
							'Configure shared description snippets for default results and search matches in one place.'
					}
				]
			}
		]
	}}
>
	<SearchDialogTriggerDesktop />
	<SearchDialogContent />
</Story>

<Story
	name="Loading status"
	args={{
		groups: [
			{
				title: 'Pages',
				items: [{ href: '#home', title: 'Home', description: 'Go to the home page' }]
			}
		]
	}}
>
	<SearchDialogTriggerDesktop />
	<SearchDialogContent>
		{#snippet status()}
			<p class="text-muted-foreground px-4 py-2 text-sm" role="status">
				Loading search data…
			</p>
		{/snippet}
	</SearchDialogContent>
</Story>

<Story
	name="App-managed shortcut"
	args={{
		keyboardShortcuts: false
	}}
>
	<SearchDialogTriggerDesktop shortcutLabel="⌘ K" />
	<SearchDialogContent />
</Story>
