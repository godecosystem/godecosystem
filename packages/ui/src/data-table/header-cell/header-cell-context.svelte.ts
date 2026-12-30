import type { Column, RowData, TableFeatures } from '@tanstack/svelte-table';
import {
	column_getFacetedUniqueValues,
	column_getFilterValue,
	column_setFilterValue
} from '@tanstack/svelte-table/static-functions';
import { createContext } from 'svelte';

import { getAppliedSelection, isAdvancedFilterValue } from '../advanced-filter';

export class DataTableHeader<TFeatures extends TableFeatures, TData extends RowData> {
	open = $state(false);
	advanced = $state(false);
	quickSearchValue: unknown = $state.raw(undefined);
	advancedValues: unknown[] | undefined = $state.raw(undefined);
	search = $state('');
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Raw state stores immutable Set snapshots.
	checkedValues = $state.raw<ReadonlySet<unknown>>(new Set());
	addCurrentSelection = $state(false);
	column: Column<TFeatures, TData>;
	readonly hasFaceting: boolean;

	constructor(column: () => Column<TFeatures, TData>) {
		this.column = column();
		this.hasFaceting = 'getFacetedUniqueValues' in this.column;
	}

	syncFilter() {
		const value = column_getFilterValue(this.column);
		if (isAdvancedFilterValue(value)) {
			this.advanced = true;
			this.advancedValues = value.values;
		} else if (this.advanced) {
			this.advancedValues = undefined;
		} else {
			this.quickSearchValue = value;
		}
	}

	beginDraft() {
		this.search = '';
		this.addCurrentSelection = false;
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Raw state stores immutable Set snapshots.
		this.checkedValues = new Set(this.advancedValues ?? this.getFacetValues());
	}

	private getFacetValues() {
		if (!this.hasFaceting) {
			throw new Error('[DataTable] Advanced filtering requires column faceting.');
		}
		return [...column_getFacetedUniqueValues(this.column, this.column.table).keys()];
	}

	setOpen(open: boolean) {
		this.open = open;
		if (open) this.syncFilter();
		if (this.advanced && this.hasFaceting) {
			this.beginDraft();
		}
	}

	setMode(advanced: boolean) {
		this.syncFilter();
		this.advanced = advanced;
		column_setFilterValue(
			this.column,
			advanced
				? this.advancedValues === undefined
					? undefined
					: { type: 'data-table-advanced-filter', values: this.advancedValues }
				: this.quickSearchValue
		);
		if (advanced && this.hasFaceting) this.beginDraft();
	}

	toggleValues(values: unknown[], checked: boolean) {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Raw state stores immutable Set snapshots.
		const next = new Set(this.checkedValues);
		for (const value of values) {
			if (checked) next.add(value);
			else next.delete(value);
		}
		this.checkedValues = next;
	}

	apply(visibleValues: unknown[]) {
		const values = getAppliedSelection(
			visibleValues,
			this.checkedValues,
			this.advancedValues,
			this.search.trim() !== '' && this.addCurrentSelection
		);
		if (values.length === 0) throw new Error('[DataTable] Select at least one filter value.');
		const allValues = this.getFacetValues();
		const selectAll =
			this.search.trim() === '' && allValues.every((value) => this.checkedValues.has(value));
		this.advancedValues = selectAll ? undefined : values;
		column_setFilterValue(
			this.column,
			selectAll ? undefined : { type: 'data-table-advanced-filter', values }
		);
		this.setOpen(false);
	}

	clear() {
		this.quickSearchValue = undefined;
		this.advancedValues = undefined;
		column_setFilterValue(this.column, undefined);
		if (this.advanced && this.hasFaceting) this.beginDraft();
	}
}

// Context erases row and feature types so it can store every table variant.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const [getDataTableHeader, set] = createContext<DataTableHeader<any, any>>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const headers = new WeakMap<object, DataTableHeader<any, any>>();

export { getDataTableHeader };

export function setDataTableHeader<TFeatures extends TableFeatures, TData extends RowData>(
	column: () => Column<TFeatures, TData>
) {
	const instance = column();
	const header = headers.get(instance);
	if (header) return set(header);

	const created = new DataTableHeader(column);
	headers.set(instance, created);
	return set(created);
}
