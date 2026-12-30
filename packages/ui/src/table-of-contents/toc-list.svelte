<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { getTOCContext, type TOCItem } from './toc-context.svelte';
	import Item from './toc-item.svelte';
	import Link from './toc-link.svelte';

	type Props = Omit<HTMLAttributes<HTMLUListElement>, 'children'> & {
		children?: Snippet<[{ entries: TOCItem[] }]>;
		item?: Snippet<[{ entry: TOCItem }]>;
	};

	let { class: className, children, item, ...restProps }: Props = $props();

	const toc = getTOCContext();
	const entries = $derived(toc.tocEntries.map(([, entry]) => entry));
</script>

<ul data-slot="toc-list" class={className} {...restProps}>
	{#if children}
		{@render children({ entries })}
	{:else}
		{#each entries as entry (entry.id)}
			{#if item}
				{@render item({ entry })}
			{:else}
				<Item>
					<Link {entry} />
				</Item>
			{/if}
		{/each}
	{/if}
</ul>
