<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import * as Select from '../../select';
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	type Props = ComponentProps<typeof Select.Trigger> & {
		sizes?: number[];
	};

	let {
		sizes = [10, 25, 50, 100],
		ref = $bindable(null),
		class: className,
		variant = 'outline',
		size = 'default',
		...restProps
	}: Props = $props();

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'rowPaginationFeature', 'PaginationRowsPerPage');
	const pageSize = $derived(table.atoms.pagination?.get()?.pageSize ?? 0);
</script>

{#if enabled}
	<Select.Root
		allowDeselect={false}
		type="single"
		value={pageSize.toString()}
		onValueChange={(value) => table.setPageSize(Number(value))}
	>
		<Select.Trigger
			bind:ref
			{variant}
			{size}
			data-slot="data-table-pagination-rows-per-page"
			class={className}
			aria-label="Rows per page"
			{...restProps}
		>
			{pageSize}
		</Select.Trigger>
		<Select.Content>
			{#each sizes as optionSize (optionSize)}
				<Select.Item value={optionSize.toString()}>
					{optionSize}
				</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
{/if}
