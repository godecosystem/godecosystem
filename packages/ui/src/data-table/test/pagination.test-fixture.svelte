<script lang="ts">
	import {
		createPaginatedRowModel,
		rowPaginationFeature,
		tableFeatures
	} from '@tanstack/svelte-table';

	import DataTableProvider from '../data-table-provider.svelte';
	import PaginationRowsPerPage from '../pagination/pagination-rows-per-page.svelte';

	const features = tableFeatures({
		rowPaginationFeature,
		paginatedRowModel: createPaginatedRowModel()
	});
	const columns = [{ accessorKey: 'name', header: 'Name' }];
	const data = [{ name: 'Alex' }];
	let triggerRef = $state<HTMLButtonElement | null>(null);
</script>

<DataTableProvider {features} {columns} {data}>
	<PaginationRowsPerPage
		bind:ref={triggerRef}
		sizes={[10, 25]}
		size="sm"
		variant="secondary"
		data-testid="page-size"
	/>
</DataTableProvider>
<output data-testid="trigger-ref">{triggerRef?.getAttribute('aria-label')}</output>
