<script lang="ts">
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	import * as Table from '../table';
	import TableBody from './data-table-body.svelte';
	import { getDataTable } from './data-table-context.svelte';
	import TableFooter from './data-table-footer.svelte';
	import TableHeader from './data-table-header.svelte';
	import {
		type DataTableViewContext,
		setDataTableViewContext
	} from './data-table-view-context.svelte';
	import type { DataTableVirtualization } from './data-table-virtualization';

	let {
		class: className,
		scrollClass,
		virtualization,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & {
		scrollClass?: ClassValue;
		virtualization?: DataTableVirtualization;
	} = $props();

	const { table } = getDataTable();
	let scrollElement = $state<HTMLDivElement | null>(null);
	const viewContext: DataTableViewContext = {
		get virtualization() {
			return virtualization;
		},
		get scrollElement() {
			return scrollElement;
		}
	};
	setDataTableViewContext(viewContext);

	const areAllColumnsHidden = $derived(table.getVisibleLeafColumns().length === 0);
	const virtualLayout = $derived(
		Boolean(viewContext.virtualization?.rows || viewContext.virtualization?.columns)
	);
	const columnVirtualization = $derived(Boolean(viewContext.virtualization?.columns));
	const hasColumnSizing = $derived(
		typeof table.getVisibleLeafColumns()[0]?.getSize === 'function'
	);
	const missingColumnSizing = $derived(columnVirtualization && !hasColumnSizing);
</script>

<Table.Wrapper bind:ref={scrollElement} class={className} {scrollClass} {...restProps}>
	{#if areAllColumnsHidden}
		<div class="text-muted-foreground flex size-full items-center justify-center p-4">
			All columns are hidden. Use the column visibility toggle to show at least one column.
		</div>
	{:else if missingColumnSizing}
		<div role="alert" class="text-destructive p-4 text-sm">
			Virtualized tables require TanStack Table's columnSizingFeature. Register it with
			tableFeatures to enable virtualization.
		</div>
	{:else}
		<Table.Root
			data-slot="data-table"
			class={virtualLayout
				? columnVirtualization
					? 'grid w-max min-w-full'
					: hasColumnSizing
						? 'grid w-max min-w-full'
						: 'grid min-w-full'
				: undefined}
		>
			<TableHeader />
			<TableBody />
			<TableFooter />
		</Table.Root>
	{/if}
</Table.Wrapper>
