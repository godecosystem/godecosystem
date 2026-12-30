<script lang="ts">
	import { FlexRender } from '@tanstack/svelte-table';

	import * as Table from '../table';
	import { getDataTable } from './data-table-context.svelte';
	import { getDataTableViewContext } from './data-table-view-context.svelte';
	import DataTableVirtualizedBody from './data-table-virtualized-body.svelte';

	const { table } = getDataTable();
	const view = getDataTableViewContext();
	const virtualization = $derived(view.virtualization);
	const rows = $derived(table.getRowModel().rows);
</script>

{#if virtualization?.rows || virtualization?.columns}
	{#key `${Boolean(virtualization.rows)}:${Boolean(virtualization.columns)}`}
		<DataTableVirtualizedBody />
	{/key}
{:else}
	<Table.Body data-slot="data-table-body">
		{#each rows as row (row.id)}
			<Table.Row data-selected={row.getIsSelected && row.getIsSelected() ? true : undefined}>
				{@const cells = row.getVisibleCells ? row.getVisibleCells() : row.getAllCells()}
				{#each cells as cell (cell.id)}
					<Table.Cell class={cell.column.columnDef.meta?.class}>
						<FlexRender {cell} />
					</Table.Cell>
				{/each}
			</Table.Row>
		{:else}
			<Table.Row>
				<Table.Cell colspan={table.getFlatHeaders().length} class="text-center">
					No results.
				</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
{/if}
