<script lang="ts">
	import { FlexRender } from '@tanstack/svelte-table';

	import * as Table from '../table';
	import { getDataTable } from './data-table-context.svelte';
	import { getDataTableViewContext } from './data-table-view-context.svelte';

	const { table } = getDataTable();
	const view = getDataTableViewContext();
	const virtualLayout = $derived(
		Boolean(view.virtualization?.rows || view.virtualization?.columns)
	);
	const columnVirtualization = $derived(Boolean(view.virtualization?.columns));
	const hasColumnSizing = $derived(
		typeof table.getVisibleLeafColumns()[0]?.getSize === 'function'
	);
	const sizedFlexLayout = $derived(columnVirtualization || hasColumnSizing);

	const hasFooters = $derived(
		table
			.getFooterGroups()
			.flatMap((group) => group.headers.map((header) => header.column.columnDef.footer))
			.some((footer) => footer !== undefined)
	);
</script>

{#if hasFooters}
	<Table.Footer data-slot="data-table-footer" class={virtualLayout ? 'grid' : undefined}>
		{#each table.getFooterGroups() as footerGroup (footerGroup.id)}
			<Table.Row
				class={virtualLayout
					? sizedFlexLayout
						? 'flex w-max min-w-full'
						: 'flex min-w-full'
					: undefined}
			>
				{#each footerGroup.headers as header (header.id)}
					<Table.Head
						colspan={header.colSpan}
						class={virtualLayout
							? sizedFlexLayout
								? 'flex flex-none'
								: 'flex min-w-0 flex-1'
							: undefined}
						style={sizedFlexLayout ? `width: ${header.getSize()}px;` : undefined}
					>
						{#if !header.isPlaceholder}
							<FlexRender footer={header} />
						{/if}
					</Table.Head>
				{/each}
			</Table.Row>
		{/each}
	</Table.Footer>
{/if}
