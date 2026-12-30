<script lang="ts">
	import {
		type ColumnDef,
		columnVisibilityFeature,
		rowSelectionFeature,
		type RowSelectionState,
		tableFeatures,
		type TableOptions
	} from '@tanstack/svelte-table';

	import Button from '../../button';
	import Checkbox from '../../checkbox';
	import { formatFilterValue, getAppliedSelection } from '../advanced-filter';
	import DataTableProvider from '../data-table-provider.svelte';
	import DataTable from '../data-table.svelte';
	import { createSelectionColumn } from '../selection/selection-column';
	import { getDataTableHeader } from './header-cell-context.svelte';

	type ValueRow = { id: string; value: unknown; label: string; count: number };
	const context = getDataTableHeader();
	const features = tableFeatures({ columnVisibilityFeature, rowSelectionFeature });
	const columns: ColumnDef<typeof features, ValueRow>[] = [
		{
			...createSelectionColumn<typeof features, ValueRow>(),
			meta: { class: 'w-8 flex-none', advancedFilter: false }
		},
		{
			accessorKey: 'label',
			header: () => 'Value',
			cell: ({ getValue }) => getValue(),
			meta: { class: 'min-w-0 flex-1 text-left', advancedFilter: false }
		},
		{
			accessorKey: 'count',
			header: () => 'Count',
			cell: ({ getValue }) => getValue(),
			meta: {
				class: 'w-14 flex-none justify-end text-right tabular-nums',
				advancedFilter: false
			}
		}
	];
	const values = $derived.by(() => {
		if (!context.column.getFacetedUniqueValues) {
			throw new Error('[DataTable] Advanced filtering requires column faceting.');
		}
		const facets = context.column.getFacetedUniqueValues();
		return [...facets].map(([value, count], index) => ({
			id: String(index),
			value,
			label: formatFilterValue(value),
			count
		}));
	});
	const matches = $derived(
		values.filter((entry) =>
			entry.label.toLowerCase().includes(context.search.trim().toLowerCase())
		)
	);
	const visibleValues = $derived(matches.map((entry) => entry.value));
	const rowSelection: RowSelectionState = $derived(
		Object.fromEntries(
			values
				.filter((entry) => context.checkedValues.has(entry.value))
				.map((entry) => [entry.id, true])
		)
	);
	const options: Omit<
		TableOptions<typeof features, ValueRow>,
		'features' | 'columns' | 'data'
	> = {
		enableHiding: false,
		getRowId: (row) => row.id,
		state: {
			get rowSelection() {
				return rowSelection;
			}
		},
		onRowSelectionChange: (updater) => {
			const next = typeof updater === 'function' ? updater(rowSelection) : updater;
			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- This temporary copy is not component state.
			const checked = new Set(context.checkedValues);
			for (const entry of matches) {
				if (next[entry.id]) checked.add(entry.value);
				else checked.delete(entry.value);
			}
			context.checkedValues = checked;
		}
	};
	const selection = $derived(
		getAppliedSelection(
			visibleValues,
			context.checkedValues,
			context.advancedValues,
			context.search.trim() !== '' && context.addCurrentSelection
		)
	);
</script>

<div class="flex min-w-0 flex-col gap-2">
	<DataTableProvider {features} {columns} data={matches} {options}>
		<DataTable
			aria-label="Filter values for {context.column.id}"
			virtualization={{ rows: { estimateSize: () => 34, overscan: 5 } }}
			scrollClass="max-h-60"
		/>
	</DataTableProvider>
	{#if context.search.trim() !== ''}
		<label class="flex items-center gap-2 text-sm">
			<Checkbox
				checked={context.addCurrentSelection}
				onCheckedChange={(checked) => (context.addCurrentSelection = checked)}
			/>
			Add current selection to filter
		</label>
	{/if}
	<div class="flex justify-end gap-2">
		<Button variant="outline" size="sm" onclick={() => context.setOpen(false)}>Cancel</Button>
		<Button
			size="sm"
			disabled={selection.length === 0}
			onclick={() => context.apply(visibleValues)}
		>
			Apply
		</Button>
	</div>
</div>
