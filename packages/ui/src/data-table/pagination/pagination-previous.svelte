<script lang="ts">
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';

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
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationPrevious');
</script>

{#if enabled}
	<Button
		bind:ref
		data-slot="data-table-pagination-previous"
		{variant}
		{size}
		class={className}
		onclick={() => table.previousPage()}
		disabled={!table.getCanPreviousPage()}
		{...restProps}
	>
		<span class="sr-only">Go to previous page</span>
		<ChevronLeftIcon />
	</Button>
{/if}
