<script lang="ts">
	import FileCode from '@lucide/svelte/icons/file-code';
	import FileText from '@lucide/svelte/icons/file-text';
	import Folder from '@lucide/svelte/icons/folder';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import * as Tree from '@repo/ui/tree';

	type Entry = { id: string; name: string; children?: Entry[] };

	const entries: Entry[] = [
		{
			id: 'src',
			name: 'src',
			children: [
				{
					id: 'components',
					name: 'components',
					children: [
						{ id: 'button', name: 'button.svelte' },
						{ id: 'card', name: 'card.svelte' }
					]
				},
				{ id: 'app', name: 'app.html' }
			]
		},
		{
			id: 'static',
			name: 'static',
			children: [{ id: 'logo', name: 'logo.svg' }]
		},
		{ id: 'readme', name: 'README.md' },
		{ id: 'package', name: 'package.json' }
	];

	let lastOpened = $state('');
</script>

{#snippet renderEntries(items: Entry[])}
	{#each items as entry (entry.id)}
		{#if entry.children}
			<Tree.Group id={entry.id} open>
				<Tree.GroupTrigger aria-label={entry.name}>
					{#snippet children({ open })}
						{#if open}
							<FolderOpen aria-hidden="true" />
						{:else}
							<Folder aria-hidden="true" />
						{/if}
						<span>{entry.name}</span>
					{/snippet}
				</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Border />
					{@render renderEntries(entry.children)}
				</Tree.GroupContent>
			</Tree.Group>
		{:else}
			<Tree.Item value={entry.id}>
				<Tree.Button onclick={() => (lastOpened = entry.name)}>
					{#if entry.name.endsWith('.md')}
						<FileText aria-hidden="true" />
					{:else}
						<FileCode aria-hidden="true" />
					{/if}
					<span>{entry.name}</span>
				</Tree.Button>
			</Tree.Item>
		{/if}
	{/each}
{/snippet}

<div class="bg-card w-full max-w-sm rounded-lg border p-4">
	<p class="mb-3 font-semibold">Project files</p>
	<Tree.Root aria-label="Project files" class="[--tree-leaf-offset:0px]">
		{@render renderEntries(entries)}
	</Tree.Root>
	<p class="text-muted-foreground mt-3 text-sm" aria-live="polite">
		{lastOpened ? `Opened ${lastOpened}` : 'Select a file to open it.'}
	</p>
</div>
