<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '../..';
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	let { class: className, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationPageCount');
</script>

{#if enabled}
	<div
		data-slot="data-table-pagination-page-count"
		class={cn('shrink-0 text-sm font-medium', className)}
		{...restProps}
	>
		Page {table.atoms.pagination.get().pageIndex + 1} of {table.getPageCount()}
	</div>
{/if}
