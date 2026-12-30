<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import {
		type ColumnDef,
		columnFacetingFeature,
		columnFilteringFeature,
		columnSizingFeature,
		columnVisibilityFeature,
		createFacetedRowModel,
		createFacetedUniqueValues,
		createFilteredRowModel,
		createPaginatedRowModel,
		createSortedRowModel,
		filterFn_includesString,
		globalFilteringFeature,
		rowPaginationFeature,
		rowSelectionFeature,
		rowSortingFeature,
		tableFeatures
	} from '@tanstack/svelte-table';

	import { TooltipProvider } from '../tooltip';
	import * as DataTable from './';
	import type { DataTableVirtualization } from './data-table-virtualization';

	type Person = { name: string; email: string; team: string };
	type VirtualPerson = {
		id: number;
		name: string;
		email: string;
		team: string;
		role: string;
		location: string;
		status: string;
		score: number;
	};

	const features = tableFeatures({
		rowSelectionFeature,
		globalFilteringFeature,
		columnVisibilityFeature,
		columnFilteringFeature,
		columnFacetingFeature,
		facetedRowModel: createFacetedRowModel(),
		facetedUniqueValues: createFacetedUniqueValues(),
		filteredRowModel: createFilteredRowModel(),
		rowSortingFeature,
		sortedRowModel: createSortedRowModel(),
		columnSizingFeature,
		rowPaginationFeature,
		paginatedRowModel: createPaginatedRowModel(),
		filterFns: { includesString: filterFn_includesString }
	});

	const people: Person[] = [
		{ name: 'Alex Morgan', email: 'alex@example.com', team: 'Engineering' },
		{ name: 'Sam Rivera', email: 'sam@example.com', team: 'Design' },
		{ name: 'Jordan Lee', email: 'jordan@example.com', team: 'Support' },
		{ name: 'Taylor Patel', email: 'taylor@example.com', team: 'Engineering' },
		{ name: 'Casey Chen', email: 'casey@example.com', team: 'Design' },
		{ name: 'Robin Kim', email: 'robin@example.com', team: 'Support' }
	];
	const virtualColumns: ColumnDef<typeof features, VirtualPerson>[] = [
		{ accessorKey: 'id', header: 'ID', size: 80 },
		{ accessorKey: 'name', header: 'Name', size: 180 },
		{ accessorKey: 'email', header: 'Email', size: 240 },
		{ accessorKey: 'team', header: 'Team', size: 160 },
		{ accessorKey: 'role', header: 'Role', size: 180 },
		{ accessorKey: 'location', header: 'Location', size: 170 },
		{ accessorKey: 'status', header: 'Status', size: 130 },
		{ accessorKey: 'score', header: 'Score', size: 110 }
	];
	const virtualColumnEstimates = virtualColumns.map((column) => column.size ?? 150);
	const virtualPeople: VirtualPerson[] = Array.from({ length: 240 }, (_, index) => ({
		id: index + 1,
		name: `Person ${index + 1}`,
		email: `person${index + 1}@example.com`,
		team: `Team ${Math.floor(index / 12) + 1}`,
		role: ['Engineer', 'Designer', 'Manager'][index % 3],
		location: ['New York', 'London', 'Tokyo', 'Remote'][index % 4],
		status: index % 5 === 0 ? 'Away' : 'Active',
		score: (index * 17) % 100
	}));
	const columnOnlyVirtualization = {
		columns: {
			estimateSize: (index) => virtualColumnEstimates[index] ?? 150,
			overscan: 3
		}
	} satisfies DataTableVirtualization;
	const rowOnlyVirtualization = {
		rows: { estimateSize: () => 40, overscan: 5 }
	} satisfies DataTableVirtualization;
	const rowAndColumnVirtualization = {
		rows: { estimateSize: () => 40, overscan: 5 },
		columns: {
			estimateSize: (index) => virtualColumnEstimates[index] ?? 150,
			overscan: 3
		}
	} satisfies DataTableVirtualization;
	const datasets: Record<string, Person[]> = {
		People: people,
		Empty: [],
		'Many values': Array.from({ length: 120 }, (_, index) => ({
			name: `Person ${index + 1}`,
			email: `person${index + 1}@example.com`,
			team: `Team ${Math.floor(index / 2) + 1}`
		})),
		'Blank values': [...people, { name: 'Guest', email: 'guest@example.com', team: '' }]
	};
	const defaults = {
		dataScenario: 'People',
		pageSize: 5,
		globalSearch: true,
		columnFiltering: true,
		advancedFilter: true,
		sorting: true,
		selection: true,
		columnVisibility: true,
		pagination: true,
		downloads: true
	};

	function getColumns(selection: boolean, advancedFilter: boolean) {
		const columns: ColumnDef<typeof features, Person>[] = [
			{ accessorKey: 'name', header: 'Name', meta: { advancedFilter } },
			{ accessorKey: 'email', header: 'Email', meta: { advancedFilter } },
			{ accessorKey: 'team', header: 'Team', meta: { advancedFilter } }
		];
		if (selection) columns.unshift(DataTable.createSelectionColumn<typeof features, Person>());
		return columns;
	}

	const { Story } = defineMeta({
		title: 'UI/Data Table',
		tags: ['autodocs'],
		args: defaults,
		argTypes: {
			dataScenario: { control: 'select', options: Object.keys(datasets) },
			pageSize: { control: { type: 'number', min: 1 } },
			globalSearch: { control: 'boolean' },
			columnFiltering: { control: 'boolean' },
			advancedFilter: { control: 'boolean' },
			sorting: { control: 'boolean' },
			selection: { control: 'boolean' },
			columnVisibility: { control: 'boolean' },
			pagination: { control: 'boolean' },
			downloads: { control: 'boolean' }
		}
	});
</script>

<Story name="Interactive">
	{#snippet template(args)}
		{#key JSON.stringify(args)}
			<DataTable.Provider
				{features}
				columns={getColumns(args.selection, args.advancedFilter)}
				data={datasets[args.dataScenario]}
				options={{
					initialState: { pagination: { pageIndex: 0, pageSize: args.pageSize } },
					enableGlobalFilter: args.globalSearch,
					enableColumnFilters: args.columnFiltering,
					enableSorting: args.sorting,
					enableRowSelection: args.selection,
					enableHiding: args.columnVisibility,
					manualPagination: !args.pagination
				}}
			>
				<TooltipProvider>
					<div class="flex w-full max-w-3xl flex-col gap-4">
						{#if args.globalSearch || args.downloads || args.columnVisibility}
							<DataTable.Toolbar class="flex items-center gap-2">
								{#if args.globalSearch}
									<DataTable.Search />
								{/if}
								{#if args.downloads}
									<DataTable.DownloadDropdown
										formats={['csv', 'json', 'excel']}
										filename="people"
									/>
								{/if}
								{#if args.columnVisibility}
									<DataTable.ColumnVisibility />
								{/if}
							</DataTable.Toolbar>
						{/if}
						<DataTable.Table scrollClass="max-h-80" />
						{#if args.selection || args.pagination}
							<DataTable.Toolbar class="flex-wrap justify-between">
								{#if args.selection}
									<DataTable.SelectionCount />
								{/if}
								{#if args.pagination}
									<DataTable.Pagination class="flex-wrap">
										<DataTable.PaginationRowsPerPage />
										<DataTable.PaginationPageCount />
										<DataTable.PaginationFirst />
										<DataTable.PaginationPrevious />
										<DataTable.PaginationNext />
										<DataTable.PaginationLast />
									</DataTable.Pagination>
								{/if}
							</DataTable.Toolbar>
						{/if}
					</div>
				</TooltipProvider>
			</DataTable.Provider>
		{/key}
	{/snippet}
</Story>

<Story name="Global Search With Mixed Values">
	<DataTable.Provider
		{features}
		columns={[
			{ accessorKey: 'name', header: 'Name' },
			{ accessorKey: 'banned', header: 'Banned' },
			{ accessorKey: 'count', header: 'Count' },
			{ accessorKey: 'notes', header: 'Notes' }
		]}
		data={[
			{ name: 'Alex Morgan', banned: false, count: 42, notes: null },
			{ name: 'Sam Rivera', banned: true, count: 0, notes: 'Review account' }
		]}
	>
		<TooltipProvider>
			<div class="flex w-full max-w-3xl flex-col gap-4">
				<DataTable.Search />
				<DataTable.Table scrollClass="max-h-80" />
			</div>
		</TooltipProvider>
	</DataTable.Provider>
</Story>

{#snippet virtualizationExample(virtualization: DataTableVirtualization)}
	<DataTable.Provider
		{features}
		columns={virtualColumns}
		data={virtualPeople}
		options={{
			initialState: { pagination: { pageIndex: 0, pageSize: 50 } }
		}}
	>
		<div class="flex w-full max-w-4xl flex-col gap-4">
			<DataTable.Table {virtualization} scrollClass="h-80" />
			<DataTable.Pagination class="flex-wrap">
				<DataTable.PaginationRowsPerPage />
				<DataTable.PaginationPageCount />
				<DataTable.PaginationFirst />
				<DataTable.PaginationPrevious />
				<DataTable.PaginationNext />
				<DataTable.PaginationLast />
			</DataTable.Pagination>
		</div>
	</DataTable.Provider>
{/snippet}

<Story name="Virtualized Columns">
	{@render virtualizationExample(columnOnlyVirtualization)}
</Story>

<Story name="Virtualized Rows">
	{@render virtualizationExample(rowOnlyVirtualization)}
</Story>

<Story name="Virtualized Rows and Columns">
	{@render virtualizationExample(rowAndColumnVirtualization)}
</Story>
