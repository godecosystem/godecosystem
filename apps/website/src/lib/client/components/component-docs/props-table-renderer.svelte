<script lang="ts">
	import { PropsTable, PropsTableRow } from '@repo/markdown/components';
	import { MarkdownRenderer } from '@repo/markdown/renderer';
	import type { MarkdownComponentProps } from '@repo/markdown/renderer';

	import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

	import { propsTableRows, textContent } from './props-table.js';
	import { getTypeValues } from './type-values.js';
	import TypeValues from './type-values.svelte';

	let { node }: MarkdownComponentProps = $props();

	function document(cell: MarkdownComponentProps['node']) {
		return { type: 'root', children: cell.children };
	}

	let rows = $derived(propsTableRows(node));
</script>

<PropsTable>
	{#each rows as row, index (index)}
		<PropsTableRow property={textContent(row[0])}>
			{#snippet type()}
				{@const typeName = textContent(row[1]).trim()}
				{@const values = getTypeValues(typeName)}
				<MarkdownRenderer document={document(row[1])} components={markdownComponents} />
				{#if values}
					<TypeValues {typeName} {values} />
				{/if}
			{/snippet}
			{#snippet typeDetails()}
				{@const values = getTypeValues(textContent(row[1]).trim())}
				<MarkdownRenderer document={document(row[1])} components={markdownComponents} />
				{#if values}
					({values.map((value) => `'${value}'`).join(', ')})
				{/if}
			{/snippet}
			{#snippet description()}
				<MarkdownRenderer document={document(row[2])} components={markdownComponents} />
			{/snippet}
			{#snippet defaultValue()}
				<MarkdownRenderer document={document(row[3])} components={markdownComponents} />
			{/snippet}
		</PropsTableRow>
	{/each}
</PropsTable>
