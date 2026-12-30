<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import File from '@lucide/svelte/icons/file';
	import Folder from '@lucide/svelte/icons/folder';
	import * as Tree from '@repo/ui/tree';

	import { type FileTreeEntry, parseFileTree } from '#lib/shared/markdown/file-tree.js';

	let { source, options = '{}' }: { source: string; options?: string } = $props();
	const id = $props.id();
	const entries = $derived(parseFileTree(source, options));
</script>

{#snippet renderEntries(items: FileTreeEntry[], parent: string, depth: number)}
	{#each items as item, index (item.name)}
		{@const itemId = `${parent}-${index}`}
		{#if item.folder}
			<Tree.Group id={itemId} open={depth === 0 || item.open} disabled={item.disabled}>
				<Tree.GroupTrigger aria-label={item.name}>
					<ChevronRight
						class="transition-transform group-data-[state=open]/tree-trigger:rotate-90"
					/>
					<Folder />
					<span>{item.name}</span>
				</Tree.GroupTrigger>
				<Tree.GroupContent>
					<Tree.Border />
					{@render renderEntries(item.children, itemId, depth + 1)}
				</Tree.GroupContent>
			</Tree.Group>
		{:else}
			<Tree.Item disabled={item.disabled}>
				<Tree.Button>
					<File />
					<span>{item.name}</span>
				</Tree.Button>
			</Tree.Item>
		{/if}
	{/each}
{/snippet}

<Tree.Root aria-label="File tree" class="rounded-md border p-2 font-mono text-sm">
	{@render renderEntries(entries, id, 0)}
</Tree.Root>
<noscript><pre>{source}</pre></noscript>
