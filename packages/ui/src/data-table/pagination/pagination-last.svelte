<script lang="ts">
	import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';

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
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationLast');
</script>

{#if enabled}
	<Button
		bind:ref
		data-slot="data-table-pagination-last"
		{variant}
		{size}
		class={className}
		onclick={() => table.lastPage()}
		disabled={!table.getCanNextPage()}
		{...restProps}
	>
		<span class="sr-only">Go to last page</span>
		<ChevronsRightIcon />
	</Button>
{/if}
