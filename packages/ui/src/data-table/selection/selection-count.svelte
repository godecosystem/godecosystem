<script lang="ts">
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'rowSelectionFeature', 'SelectionCount');
</script>

{#if enabled}
	<p>
		{table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows
			.length} row(s) selected.
	</p>
{/if}
