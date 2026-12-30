<script lang="ts">
	import * as DataTable from '@repo/ui/data-table';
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

	type Person = { name: string; email: string };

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
		rowPaginationFeature,
		paginatedRowModel: createPaginatedRowModel(),
		filterFns: { includesString: filterFn_includesString }
	});

	const columns: ColumnDef<typeof features, Person>[] = [
		DataTable.createSelectionColumn<typeof features, Person>(),
		{ id: 'Name', accessorKey: 'name', header: 'Name' },
		{ id: 'Email', accessorKey: 'email', header: 'Email' }
	];

	let data = $state<Person[]>([
		{ name: 'Alex Morgan', email: 'alex@example.com' },
		{ name: 'Sam Rivera', email: 'sam@example.com' },
		{ name: 'Taylor Chen', email: 'taylor@example.com' },
		{ name: 'Casey Lee', email: 'casey@example.com' },
		{ name: 'Jordan Lee', email: 'jordan@example.com' },
		{ name: 'Morgan Davis', email: 'morgan@example.com' },
		{ name: 'Jamie Park', email: 'jamie@example.com' },
		{ name: 'Robin Kim', email: 'robin@example.com' }
	]);
</script>

<DataTable.Provider {features} {columns} {data}>
	<div class="flex w-full flex-col gap-4">
		<DataTable.Toolbar>
			<DataTable.Search />
			<DataTable.DownloadDropdown />
			<DataTable.ColumnVisibility />
		</DataTable.Toolbar>

		<DataTable.Table scrollClass="max-h-64" />

		<DataTable.Toolbar class="flex-wrap justify-between">
			<DataTable.SelectionCount />

			<DataTable.Pagination class="flex-wrap">
				<DataTable.PaginationRowsPerPage />
				<DataTable.PaginationPageCount />
				<DataTable.PaginationFirst />
				<DataTable.PaginationPrevious />
				<DataTable.PaginationNext />
				<DataTable.PaginationLast />
			</DataTable.Pagination>
		</DataTable.Toolbar>
	</div>
</DataTable.Provider>
