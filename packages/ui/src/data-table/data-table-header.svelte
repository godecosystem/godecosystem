<script lang="ts">
	import { FlexRender } from '@tanstack/svelte-table';

	import * as Table from '../table';
	import { getDataTable } from './data-table-context.svelte';
	import { getDataTableViewContext } from './data-table-view-context.svelte';

	const { table } = getDataTable();
	const view = getDataTableViewContext();
	const virtualLayout = $derived(
		Boolean(view.virtualization?.rows || view.virtualization?.columns)
	);
	const columnVirtualization = $derived(Boolean(view.virtualization?.columns));
	const hasColumnSizing = $derived(
		typeof table.getVisibleLeafColumns()[0]?.getSize === 'function'
	);
	const sizedFlexLayout = $derived(columnVirtualization || hasColumnSizing);
</script>

{#if table.getHeaderGroups().length > 0}
	<Table.Header data-slot="data-table-header" class={virtualLayout ? 'grid' : undefined}>
		{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
			<Table.Row
				class={virtualLayout
					? sizedFlexLayout
						? 'flex w-max min-w-full'
						: 'flex min-w-full'
					: undefined}
			>
				{#each headerGroup.headers as header (header.id)}
					<Table.Head
						colspan={header.colSpan}
						class={virtualLayout
							? columnVirtualization
								? `flex flex-none ${header.column.columnDef.meta?.class ?? ''}`
								: hasColumnSizing
									? `flex min-w-0 flex-none ${header.column.columnDef.meta?.class ?? ''}`
									: `flex ${header.column.columnDef.meta?.class ?? 'min-w-0 flex-1'}`
							: header.column.columnDef.meta?.class}
						style={sizedFlexLayout ? `width: ${header.getSize()}px;` : undefined}
					>
						{#if !header.isPlaceholder}
							<FlexRender {header} />
						{/if}
					</Table.Head>
				{/each}
			</Table.Row>
		{/each}
	</Table.Header>
{/if}
