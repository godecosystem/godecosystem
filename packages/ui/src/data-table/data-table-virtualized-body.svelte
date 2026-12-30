<script lang="ts">
	import { FlexRender } from '@tanstack/svelte-table';
	import { createVirtualizer, type VirtualItem } from '@tanstack/svelte-virtual';
	import { untrack } from 'svelte';
	import { get } from 'svelte/store';

	import * as Table from '../table';
	import { getDataTable } from './data-table-context.svelte';
	import { getDataTableViewContext } from './data-table-view-context.svelte';

	const { table } = getDataTable();
	const view = getDataTableViewContext();
	const virtualization = $derived(view.virtualization ?? {});
	const columnVirtualization = $derived(Boolean(virtualization.columns));
	const scrollElement = $derived(view.scrollElement);
	const rows = $derived(table.getRowModel().rows);
	type DataTableRow = (typeof rows)[number];
	const visibleColumns = $derived(table.getVisibleLeafColumns());
	const hasColumnSizing = $derived(typeof visibleColumns[0]?.getSize === 'function');
	const isFirefox = typeof navigator !== 'undefined' && navigator.userAgent.includes('Firefox');
	const initialRowOptions = untrack(() => virtualization.rows);
	const initialColumnOptions = untrack(() => virtualization.columns);

	const rowVirtualizer = initialRowOptions
		? createVirtualizer<HTMLDivElement, HTMLTableRowElement>({
				count: 0,
				getScrollElement: () => scrollElement,
				estimateSize: initialRowOptions.estimateSize,
				overscan: initialRowOptions.overscan ?? 5,
				measureElement: isFirefox
					? initialRowOptions.measureElement
					: (element, entry, instance) =>
							initialRowOptions.measureElement?.(element, entry, instance) ??
							element.getBoundingClientRect().height
			})
		: undefined;

	const columnVirtualizer = initialColumnOptions
		? createVirtualizer<HTMLDivElement, HTMLTableCellElement>({
				count: 0,
				getScrollElement: () => scrollElement,
				estimateSize: initialColumnOptions.estimateSize,
				horizontal: true,
				overscan: initialColumnOptions.overscan ?? 3
			})
		: undefined;
	const sizedFlexLayout = $derived(Boolean(columnVirtualizer || hasColumnSizing));

	let rowVirtualItems = $state<VirtualItem[]>([]);
	let rowVirtualSize = $state(0);
	let columnVirtualItems = $state<VirtualItem[]>([]);
	let columnVirtualSize = $state(0);

	$effect(() => {
		if (!rowVirtualizer || !virtualization.rows) return;
		const settings = virtualization.rows;
		const currentRows = rows;

		get(rowVirtualizer).setOptions({
			count: currentRows.length,
			getScrollElement: () => scrollElement,
			getItemKey: (index) => currentRows[index]?.id ?? index,
			estimateSize: settings.estimateSize,
			overscan: settings.overscan ?? 5,
			measureElement:
				settings.measureElement ??
				(isFirefox ? undefined : (element) => element.getBoundingClientRect().height)
		});
	});

	$effect(() => {
		if (!columnVirtualizer || !virtualization.columns) return;
		const settings = virtualization.columns;
		const currentColumns = visibleColumns;

		get(columnVirtualizer).setOptions({
			count: currentColumns.length,
			getScrollElement: () => scrollElement,
			getItemKey: (index) => currentColumns[index]?.id ?? index,
			estimateSize: settings.estimateSize,
			horizontal: true,
			overscan: settings.overscan ?? 3
		});
	});

	$effect(() => {
		if (!columnVirtualizer) return;
		table.atoms.columnSizing?.get();
		get(columnVirtualizer).measure();
	});

	$effect(() => {
		if (!rowVirtualizer) return;
		return rowVirtualizer.subscribe((instance) => {
			rowVirtualItems = instance.getVirtualItems();
			rowVirtualSize = instance.getTotalSize();
		});
	});

	$effect(() => {
		if (!columnVirtualizer) return;
		return columnVirtualizer.subscribe((instance) => {
			columnVirtualItems = instance.getVirtualItems();
			columnVirtualSize = instance.getTotalSize();
		});
	});

	const virtualPaddingLeft = $derived.by(() => columnVirtualItems[0]?.start ?? 0);

	const virtualPaddingRight = $derived.by(() => {
		const items = columnVirtualItems;
		return items.length ? columnVirtualSize - (items[items.length - 1]?.end ?? 0) : 0;
	});

	function measureElement(node: HTMLTableRowElement) {
		if (rowVirtualizer) get(rowVirtualizer).measureElement(node);
	}

	function cellStyle(size: number) {
		return `width: ${size}px;`;
	}

	function spacerStyle(size: number) {
		return `width: ${size}px;`;
	}
</script>

{#snippet renderCells(row: DataTableRow)}
	{@const cells = row.getVisibleCells ? row.getVisibleCells() : row.getAllCells()}
	{#if columnVirtualizer}
		{#if virtualPaddingLeft > 0}
			<Table.Cell
				aria-hidden="true"
				class="flex-none p-0"
				style={spacerStyle(virtualPaddingLeft)}
			/>
		{/if}
		{#each columnVirtualItems as virtualColumn (virtualColumn.key)}
			{@const cell = cells[virtualColumn.index]}
			{#if cell}
				<Table.Cell
					class={`min-w-0 flex-none ${cell.column.columnDef.meta?.class ?? ''}`}
					style={cellStyle(cell.column.getSize())}
				>
					<FlexRender {cell} />
				</Table.Cell>
			{/if}
		{/each}
		{#if virtualPaddingRight > 0}
			<Table.Cell
				aria-hidden="true"
				class="flex-none p-0"
				style={spacerStyle(virtualPaddingRight)}
			/>
		{/if}
	{:else}
		{#each cells as cell (cell.id)}
			<Table.Cell
				class={rowVirtualizer
					? sizedFlexLayout
						? `min-w-0 flex-none ${cell.column.columnDef.meta?.class ?? ''}`
						: `flex ${cell.column.columnDef.meta?.class ?? 'min-w-0 flex-1'}`
					: cell.column.columnDef.meta?.class}
				style={rowVirtualizer && sizedFlexLayout
					? cellStyle(cell.column.getSize())
					: undefined}
			>
				<FlexRender {cell} />
			</Table.Cell>
		{/each}
	{/if}
{/snippet}

<Table.Body
	data-slot="data-table-body"
	class="relative grid"
	style={rowVirtualizer && rows.length ? `height: ${rowVirtualSize}px;` : undefined}
>
	{#if rows.length === 0}
		<Table.Row class={columnVirtualization ? 'flex w-max min-w-full' : 'flex min-w-full'}>
			<Table.Cell colspan={table.getFlatHeaders().length} class="text-center">
				No results.
			</Table.Cell>
		</Table.Row>
	{:else if rowVirtualizer}
		{#each rowVirtualItems as virtualRow (virtualRow.key)}
			{@const row = rows[virtualRow.index]}
			{#if row}
				<Table.Row
					data-index={virtualRow.index}
					data-selected={row.getIsSelected && row.getIsSelected() ? true : undefined}
					measure={measureElement}
					class={sizedFlexLayout
						? 'absolute top-0 flex w-max min-w-full'
						: 'absolute top-0 flex min-w-full'}
					style={`transform: translateY(${virtualRow.start}px);`}
				>
					{@render renderCells(row)}
				</Table.Row>
			{/if}
		{/each}
	{:else}
		{#each rows as row (row.id)}
			<Table.Row
				data-selected={row.getIsSelected && row.getIsSelected() ? true : undefined}
				class={columnVirtualizer ? 'flex w-max min-w-full' : undefined}
			>
				{@render renderCells(row)}
			</Table.Row>
		{/each}
	{/if}
</Table.Body>
