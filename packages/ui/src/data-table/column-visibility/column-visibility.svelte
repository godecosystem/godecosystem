<script lang="ts">
	import Settings2Icon from '@lucide/svelte/icons/settings-2';

	import { Button } from '../../button';
	import * as DropdownMenu from '../../dropdown-menu';
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'columnVisibilityFeature', 'ColumnVisibility');
</script>

{#if enabled}
	{@const columns = table
		.getAllColumns()
		.filter((col) => typeof col.accessorFn !== 'undefined' && col.getCanHide())}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger data-slot="data-table-column-visibility">
			{#snippet child({ props })}
				<Button variant="outline" {...props}>
					<Settings2Icon />
					Columns
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content>
			{#each columns as column (column.id)}
				<DropdownMenu.CheckboxItem
					bind:checked={() => column.getIsVisible(), (v) => column.toggleVisibility(!!v)}
					closeOnSelect={false}
				>
					{column.id}
				</DropdownMenu.CheckboxItem>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/if}
