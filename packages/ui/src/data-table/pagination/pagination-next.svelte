<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';

	import { Button, type ButtonProps } from '../../button';
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	let {
		class: className,
		variant = 'outline',
		size = 'icon',
		ref = $bindable(null),
		...restProps
	}: ButtonProps = $props();

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationNext');
</script>

{#if enabled}
	<Button
		bind:ref
		data-slot="data-table-pagination-next"
		{variant}
		{size}
		class={className}
		onclick={() => table.nextPage()}
		disabled={!table.getCanNextPage()}
		{...restProps}
	>
		<span class="sr-only">Go to next page</span>
		<ChevronRightIcon />
	</Button>
{/if}
