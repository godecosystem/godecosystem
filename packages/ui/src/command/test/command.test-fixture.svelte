<script lang="ts">
	import * as Command from '@repo/ui/command';

	let { loading }: { loading?: 'default' | 'custom' } = $props();

	let search = $state('');
	let chosen = $state('');
</script>

<Command.Root label="Actions">
	<Command.Input aria-label="Search actions" bind:value={search} />
	<Command.List>
		{#if loading === 'default'}
			<Command.Loading progress={50} />
		{:else if loading === 'custom'}
			<Command.Loading progress={50} class="py-2 text-left">
				<span>Fetching commands</span>
			</Command.Loading>
		{/if}
		<Command.Empty>No results</Command.Empty>
		<Command.Group heading="Documents">
			<Command.Item value="create" onSelect={() => (chosen = 'create')}>Create</Command.Item>
			<Command.Item value="export" onSelect={() => (chosen = 'export')}>Export</Command.Item>
		</Command.Group>
	</Command.List>
</Command.Root>
<output data-testid="search">{search}</output>
<output data-testid="chosen">{chosen}</output>
