import type {
	ColumnDef,
	ColumnMeta,
	RowData,
	SvelteTable,
	TableFeatures,
	TableOptions
} from '@tanstack/svelte-table';
import { createTable, renderComponent } from '@tanstack/svelte-table';
import { createContext } from 'svelte';

import Highlighter from '../highlighter';
import { createAdvancedFilterFn } from './advanced-filter';
import HeaderCell from './header-cell/header-cell.svelte';

export type DataTableInput<
	TFeatures extends TableFeatures = TableFeatures,
	TData extends RowData = RowData
> = {
	features: TFeatures;
	columns: ColumnDef<TFeatures, TData>[];
	data: TData[];
	options?: Omit<TableOptions<TFeatures, TData>, 'columns' | 'data' | 'features'>;
};

type ReturnFunction<T> = {
	[K in keyof T]: () => T[K];
};

type DataTableProps<
	TFeatures extends TableFeatures = TableFeatures,
	TData extends RowData = RowData
> = ReturnFunction<DataTableInput<TFeatures, TData>>;

class DataTable<TFeatures extends TableFeatures = TableFeatures, TData extends RowData = RowData> {
	readonly table: SvelteTable<TFeatures, TData>;

	constructor(props: DataTableProps<TFeatures, TData>) {
		const options = props.options?.();
		const defaults = options?.defaultColumn as ColumnDef<TableFeatures, TData> | undefined;
		const columns = this.getUpdatedColumns(props.columns(), defaults?.filterFn);

		// `features` can't be validated against a generic `TFeatures`, only a concrete feature set
		const tableOptions = {
			features: props.features(),
			columns,
			get data() {
				return props.data();
			},
			...props.options?.()
		} as unknown as TableOptions<TFeatures, TData>;

		this.table = createTable(tableOptions);
	}

	private getUpdatedColumns(
		columns: ColumnDef<TFeatures, TData>[],
		defaultFilterFn?: ColumnDef<TableFeatures, TData>['filterFn']
	): ColumnDef<TFeatures, TData>[] {
		return columns.map((column) => {
			const updatedColumn = { ...column } as ColumnDef<TFeatures, TData> & {
				columns?: ColumnDef<TFeatures, TData>[];
			};

			if (updatedColumn.columns) {
				updatedColumn.columns = this.getUpdatedColumns(
					updatedColumn.columns,
					defaultFilterFn
				);
			}

			const filterColumn = updatedColumn as ColumnDef<TableFeatures, TData>;
			if (filterColumn.meta?.advancedFilter !== false) {
				filterColumn.filterFn = createAdvancedFilterFn(
					filterColumn.filterFn ?? defaultFilterFn
				);
			}

			const initialHeader = updatedColumn.header ?? updatedColumn.id;

			if (!initialHeader) {
				updatedColumn.header = '';
				return updatedColumn;
			}

			if (typeof initialHeader !== 'string') return updatedColumn;

			const meta = updatedColumn.meta as ColumnMeta<TFeatures, TData> | undefined;
			updatedColumn.meta = {
				...updatedColumn.meta,
				download: {
					label: initialHeader,
					...meta?.download
				}
			} as unknown as NonNullable<typeof updatedColumn.meta>;

			updatedColumn.header = ({ column }) =>
				renderComponent(HeaderCell, { column: column as never, title: initialHeader });

			// feature-specific slots (enableGlobalFilter, atoms.globalFilter) aren't visible on a generic TFeatures
			const col = updatedColumn as ColumnDef<TableFeatures, TData>;
			if (col.enableGlobalFilter !== false && col.cell === undefined) {
				col.cell = (info) => {
					const value = info.getValue();
					const filter = info.table.atoms.globalFilter
						? info.table.atoms.globalFilter.get()
						: null;
					return filter && typeof value === 'string'
						? renderComponent(Highlighter, {
								text: value,
								query: filter
							})
						: value;
				};
			}

			return updatedColumn;
		});
	}
}

// Context erases row and feature types so it can store every table variant.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const [getDataTable, set] = createContext<DataTable<any, any>>();

export { getDataTable };

export function setDataTable<
	TFeatures extends TableFeatures = TableFeatures,
	TData extends RowData = RowData
>(props: DataTableProps<TFeatures, TData>) {
	return set(new DataTable<TFeatures, TData>(props));
}
