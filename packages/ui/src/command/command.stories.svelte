<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as Command from './';
	import { Root as CommandRoot } from './';

	const { Story } = defineMeta({
		title: 'UI/Command',
		component: CommandRoot,
		tags: ['autodocs']
	});
</script>

<Story name="Searchable commands" asChild>
	<Command.Root label="Actions" class="max-w-sm">
		<Command.Input aria-label="Search actions" placeholder="Search actions..." />
		<Command.List>
			<Command.Empty>No matching actions.</Command.Empty>
			<Command.Group heading="Actions">
				<Command.Item value="new"
					>New document <Command.Shortcut><kbd>CTRL</kbd><kbd>N</kbd></Command.Shortcut
					></Command.Item
				>
				<Command.Item value="export">Export</Command.Item>
				<Command.Item value="disabled" disabled>Unavailable</Command.Item>
			</Command.Group>
			<Command.Separator />
			<Command.Group heading="Navigation">
				<Command.LinkItem value="settings" href="#settings">Settings</Command.LinkItem>
			</Command.Group>
		</Command.List>
	</Command.Root>
</Story>

<Story name="Loading" asChild>
	<Command.Root label="Actions" class="max-w-sm">
		<Command.Input aria-label="Search actions" placeholder="Search actions..." />
		<Command.List><Command.Loading progress={50} /></Command.List>
	</Command.Root>
</Story>

<Story name="Custom loading" asChild>
	<Command.Root label="Actions" class="max-w-sm">
		<Command.Input aria-label="Search actions" placeholder="Search actions..." />
		<Command.List>
			<Command.Loading progress={50}>Fetching commands...</Command.Loading>
		</Command.List>
	</Command.Root>
</Story>
