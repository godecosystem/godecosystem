import type { Column, FilterFn, RowData, TableFeatures } from '@tanstack/svelte-table';

export type AdvancedFilterValue = {
	type: 'data-table-advanced-filter';
	values: unknown[];
};

export function isAdvancedFilterValue(value: unknown): value is AdvancedFilterValue {
	return (
		typeof value === 'object' &&
		value !== null &&
		'type' in value &&
		value.type === 'data-table-advanced-filter' &&
		'values' in value &&
		Array.isArray(value.values)
	);
}

export function formatFilterValue(value: unknown): string {
	if (value === null || value === undefined || value === '') return '(Blanks)';
	if (value instanceof Date) return value.toISOString();
	return String(value);
}

export function getAppliedSelection(
	visibleValues: unknown[],
	checkedValues: ReadonlySet<unknown>,
	previousValues: unknown[] | undefined,
	addCurrentSelection: boolean
): unknown[] {
	const matches = visibleValues.filter((value) => checkedValues.has(value));
	return [...new Set(addCurrentSelection ? [...(previousValues ?? []), ...matches] : matches)];
}

export function createAdvancedFilterFn<TData extends RowData>(
	original: FilterFn<TableFeatures, TData> | string = 'auto'
): FilterFn<TableFeatures, TData> {
	function getQuickFilter(column: Column<TableFeatures, TData>): FilterFn<TableFeatures, TData> {
		const filter =
			typeof original === 'function'
				? original
				: original === 'auto'
					? column.getAutoFilterFn()
					: column.table._rowModelFns.filterFns?.[original];
		if (!filter) {
			throw new Error(
				`[DataTable] Missing quick filter '${String(original)}' for '${column.id}'.`
			);
		}
		return filter;
	}

	const filter: FilterFn<TableFeatures, TData> = (row, columnId, value, addMeta) => {
		if (isAdvancedFilterValue(value)) {
			return row.getUniqueValues(columnId).some((entry) => value.values.includes(entry));
		}
		const column = row.table.getColumn(columnId);
		if (!column) throw new Error(`[DataTable] Unknown filter column '${columnId}'.`);
		const quick = getQuickFilter(column);
		return quick(row, columnId, quick.resolveFilterValue?.(value, column) ?? value, addMeta);
	};
	filter.autoRemove = (value, column) => {
		if (value === undefined) return true;
		if (isAdvancedFilterValue(value)) return false;
		if (!column) throw new Error('[DataTable] Removing a quick filter requires its column.');
		const quick = getQuickFilter(column);
		return quick.autoRemove
			? quick.autoRemove(value, column)
			: value === undefined || value === null || value === '';
	};
	return filter;
}
