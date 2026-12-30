<script lang="ts">
	import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';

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
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationFirst');
</script>

{#if enabled}
	<Button
		bind:ref
		data-slot="data-table-pagination-first"
		{variant}
		{size}
		class={className}
		onclick={() => table.firstPage()}
		disabled={!table.getCanPreviousPage()}
		{...restProps}
	>
		<span class="sr-only">Go to first page</span>
		<ChevronsLeftIcon />
	</Button>
{/if}
