import type { ColumnDef, RowData, TableFeatures } from '@tanstack/svelte-table';
import { renderComponent } from '@tanstack/svelte-table';

import SelectionCell from './selection-cell.svelte';
import SelectionHeader from './selection-header.svelte';

type SelectionTable = {
	options: { features?: TableFeatures };
	getIsAllRowsSelected: () => boolean;
	getIsSomeRowsSelected: () => boolean;
	toggleAllRowsSelected: () => void;
};

type SelectionRow = {
	table: { options: { features?: TableFeatures } };
	getCanSelect: () => boolean;
	getIsSelected: () => boolean;
	toggleSelected: () => void;
};

export function createSelectionColumn<TFeatures extends TableFeatures, TData extends RowData>(
	id = 'select'
): ColumnDef<TFeatures, TData> {
	return {
		id,
		enableSorting: false,
		enableColumnFilter: false,
		enableGlobalFilter: false,
		enableHiding: false,
		header: ({ table }: { table: SelectionTable }) =>
			renderComponent(SelectionHeader, { table }),
		cell: ({ row }: { row: SelectionRow }) => renderComponent(SelectionCell, { row }),
		meta: {
			class: 'w-0'
		}
	} as unknown as ColumnDef<TFeatures, TData>;
}
