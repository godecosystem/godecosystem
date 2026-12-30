import {
	columnFacetingFeature,
	columnFilteringFeature,
	columnVisibilityFeature,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFilteredRowModel,
	createPaginatedRowModel,
	createTable,
	type FilterFn,
	filterFn_includesString,
	globalFilteringFeature,
	rowPaginationFeature,
	rowSortingFeature,
	type TableFeatures,
	tableFeatures
} from '@tanstack/svelte-table';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createAdvancedFilterFn,
	formatFilterValue,
	getAppliedSelection,
	isAdvancedFilterValue
} from '../advanced-filter';
import { DataTableHeader } from '../header-cell/header-cell-context.svelte';
import { withEffectRoot } from './effect-root.svelte';

type Person = { name: string; team: string | null | undefined; age: number | string };
const people: Person[] = [
	{ name: 'Alex', team: 'Engineering', age: 24 },
	{ name: 'Sam', team: 'Design', age: '24' },
	{ name: 'Taylor', team: 'Engineering', age: 40 },
	{ name: 'Casey', team: 'Design', age: 40 },
	{ name: 'Robin', team: null, age: 30 },
	{ name: 'Jordan', team: undefined, age: 30 }
];

const disposals: (() => void)[] = [];
afterEach(() => {
	for (const dispose of disposals.splice(0)) dispose();
});

function setup(
	data = people,
	quickFilter: FilterFn<TableFeatures, Person> | string = 'includesString'
) {
	const features: TableFeatures = tableFeatures({
		columnFilteringFeature,
		columnFacetingFeature,
		columnVisibilityFeature,
		rowSortingFeature,
		globalFilteringFeature,
		rowPaginationFeature,
		filteredRowModel: createFilteredRowModel(),
		facetedRowModel: createFacetedRowModel(),
		facetedUniqueValues: createFacetedUniqueValues(),
		paginatedRowModel: createPaginatedRowModel(),
		filterFns: { includesString: filterFn_includesString }
	});
	const { value: table, dispose } = withEffectRoot(() =>
		createTable({
			features,
			data,
			columns: [
				{ accessorKey: 'name', filterFn: createAdvancedFilterFn<Person>(quickFilter) },
				{ accessorKey: 'team', filterFn: createAdvancedFilterFn<Person>(quickFilter) },
				{ accessorKey: 'age', filterFn: createAdvancedFilterFn<Person>(quickFilter) }
			],
			initialState: { pagination: { pageIndex: 0, pageSize: 1 } }
		})
	);
	disposals.push(dispose);
	const column = table.getColumn('team');
	if (!column) throw new Error('Missing test column.');
	return { table, column, state: new DataTableHeader(() => column) };
}

describe('advanced filter matching and faceting', () => {
	it('matches exact values and distinguishes numeric and string values', () => {
		const { table } = setup();
		table.getColumn('age')?.setFilterValue({
			type: 'data-table-advanced-filter',
			values: [24]
		});
		expect(table.getFilteredRowModel().rows.map((row) => row.original.name)).toEqual(['Alex']);
	});

	it('preserves named quick filters and their normalization', () => {
		const { table, column } = setup();
		column.setFilterValue('ENGINEER');
		expect(table.getFilteredRowModel().rows).toHaveLength(2);
		column.setFilterValue('');
		expect(column.getIsFiltered()).toBe(false);
	});

	it('preserves custom quick filters, metadata, normalization, and auto-removal', () => {
		const custom: FilterFn<TableFeatures, Person> = (row, id, value, addMeta) => {
			addMeta?.({});
			return String(row.getValue(id)) === value;
		};
		custom.resolveFilterValue = (value) => String(value).trim();
		custom.autoRemove = (value) => value === 'REMOVE';
		const { table, column } = setup(people, custom);
		column.setFilterValue(' Design ');
		expect(table.getFilteredRowModel().rows).toHaveLength(2);
		column.setFilterValue('REMOVE');
		expect(column.getIsFiltered()).toBe(false);
		column.setFilterValue({ type: 'data-table-advanced-filter', values: ['Engineering'] });
		expect(table.getFilteredRowModel().rows).toHaveLength(2);
	});

	it('uses faceted counts ignoring its own filter and pagination but respecting other filters', () => {
		const { table, column } = setup();
		column.setFilterValue({ type: 'data-table-advanced-filter', values: ['Design'] });
		expect(table.getRowModel().rows).toHaveLength(1);
		expect(column.getFacetedUniqueValues().get('Engineering')).toBe(2);
		table.getColumn('name')?.setFilterValue('Alex');
		expect([...column.getFacetedUniqueValues()]).toEqual([['Engineering', 1]]);
		table.getColumn('name')?.setFilterValue(undefined);
		table.setGlobalFilter('Taylor');
		expect([...column.getFacetedUniqueValues()]).toEqual([['Engineering', 1]]);
	});

	it('keeps null and undefined values distinct despite sharing the blank label', () => {
		const { table, column } = setup();
		column.setFilterValue({ type: 'data-table-advanced-filter', values: [null] });
		expect(table.getFilteredRowModel().rows.map((row) => row.original.name)).toEqual(['Robin']);
		expect(formatFilterValue(null)).toBe('(Blanks)');
		expect(formatFilterValue(undefined)).toBe('(Blanks)');
		expect(formatFilterValue('')).toBe('(Blanks)');
	});

	it('reports missing quick filter functions explicitly', () => {
		const { column } = setup(people, 'missing');
		expect(() => column.setFilterValue('anything')).toThrow('Missing quick filter');
	});
});

describe('advanced filter workflow', () => {
	it('starts in quick mode and restores each mode while applying only one', () => {
		const { table, column, state } = setup();
		expect(state.advanced).toBe(false);
		column.setFilterValue('Design');
		state.setMode(true);
		expect(table.getFilteredRowModel().rows).toHaveLength(6);
		state.toggleValues(['Design', null, undefined], false);
		state.apply([...column.getFacetedUniqueValues().keys()]);
		expect(table.getFilteredRowModel().rows.map((row) => row.original.team)).toEqual([
			'Engineering',
			'Engineering'
		]);
		state.setMode(false);
		expect(column.getFilterValue()).toBe('Design');
		state.setMode(true);
		expect(isAdvancedFilterValue(column.getFilterValue())).toBe(true);
		expect(table.getFilteredRowModel().rows).toHaveLength(2);
	});

	it('does not apply draft edits and discards them on menu dismissal', () => {
		const { column, state } = setup();
		state.setMode(true);
		state.toggleValues(['Design'], false);
		expect(column.getFilterValue()).toBeUndefined();
		state.setOpen(false);
		state.setOpen(true);
		expect(state.checkedValues.has('Design')).toBe(true);
	});

	it('applies only checked search matches and can add the previously applied selection', () => {
		const { column, state } = setup();
		state.setMode(true);
		state.search = 'Engineering';
		state.apply(['Engineering']);
		state.setOpen(true);
		state.search = 'Design';
		state.toggleValues(['Design'], true);
		state.addCurrentSelection = true;
		state.apply(['Design']);
		expect(column.getFilterValue()).toEqual({
			type: 'data-table-advanced-filter',
			values: ['Engineering', 'Design']
		});
		state.setOpen(true);
		state.search = 'Design';
		state.apply(['Design']);
		expect(column.getFilterValue()).toEqual({
			type: 'data-table-advanced-filter',
			values: ['Design']
		});
	});

	it('clears the active filter when all available values are selected without searching', () => {
		const { column, state } = setup();
		state.setMode(true);
		state.apply([...column.getFacetedUniqueValues().keys()]);
		expect(column.getIsFiltered()).toBe(false);
	});

	it('rejects empty selections and clears remembered settings in both modes', () => {
		const { column, state } = setup();
		column.setFilterValue('Design');
		state.setMode(true);
		state.toggleValues([...state.checkedValues], false);
		expect(() => state.apply([...column.getFacetedUniqueValues().keys()])).toThrow(
			'Select at least one'
		);
		state.clear();
		state.setMode(false);
		expect(column.getFilterValue()).toBeUndefined();
		state.setMode(true);
		expect(column.getFilterValue()).toBeUndefined();
	});

	it('synchronizes externally reset filters when reopening', () => {
		const { column, state } = setup();
		state.setMode(true);
		state.search = 'Design';
		state.apply(['Design']);
		column.setFilterValue(undefined);
		state.setOpen(true);
		expect(state.advancedValues).toBeUndefined();
		expect(state.checkedValues.has('Engineering')).toBe(true);
	});

	it('handles empty facets and computes search-scoped selections without losing value identity', () => {
		const { state } = setup([]);
		state.setMode(true);
		expect([...state.checkedValues]).toEqual([]);
		expect(getAppliedSelection([], new Set(), undefined, false)).toEqual([]);
		expect(getAppliedSelection([24, '24'], new Set([24]), ['Design'], true)).toEqual([
			'Design',
			24
		]);
	});
});
