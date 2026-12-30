<script lang="ts">
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import FunnelXIcon from '@lucide/svelte/icons/funnel-x';
	import type { Column, RowData, TableFeatures } from '@tanstack/svelte-table';
	import type { Component } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '../..';
	import Button from '../../button';
	import * as DropdownMenu from '../../dropdown-menu';
	import * as Tooltip from '../../tooltip';
	import { isAdvancedFilterValue } from '../advanced-filter';
	import { hasTableFeature } from '../data-table-feature-guard';
	import { setDataTableHeader } from './header-cell-context.svelte';
	import HeaderHideSection from './header-hide-section.svelte';
	import HeaderSearchSection from './header-search-section.svelte';
	import HeaderSortSection from './header-sort-section.svelte';

	type Props = {
		column: Column<TableFeatures, RowData>;
		title: string;
	} & HTMLAttributes<HTMLDivElement>;

	let { column, title, class: className, ...restProps }: Props = $props();

	const context = setDataTableHeader(() => column);
	const canFilter = $derived(
		typeof column.getCanFilter === 'function'
			? column.getCanFilter()
			: hasTableFeature(context.column.table, 'columnFilteringFeature', 'HeaderCell') && false
	);
	const canSort = $derived(
		typeof column.getCanSort === 'function'
			? column.getCanSort()
			: hasTableFeature(context.column.table, 'rowSortingFeature', 'HeaderCell') && false
	);
	const canHide = $derived(
		typeof column.getCanHide === 'function'
			? column.getCanHide()
			: hasTableFeature(context.column.table, 'columnVisibilityFeature', 'HeaderCell') &&
					false
	);

	const components: Component[] = $derived([
		...(canFilter ? [HeaderSearchSection] : []),
		...(canSort ? [HeaderSortSection] : []),
		...(canHide ? [HeaderHideSection] : [])
	]);

	let dropdownContent: HTMLDivElement | null = $state(null);
</script>

{#if components.length === 0}
	{title}
{:else}
	<div class={cn('flex items-center', className)} {...restProps}>
		<DropdownMenu.Root bind:open={context.open} onOpenChange={(open) => context.setOpen(open)}>
			<DropdownMenu.Trigger
				onpointerdown={(event) => {
					if (canSort && event.ctrlKey) {
						column.toggleSorting(undefined, event.shiftKey); // automatically cycles through sorting with no params
					}
				}}
			>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						class="data-[state=open]:bg-card hover:bg-card data-[state=open]:text-foreground data-[state=open]:shadow"
					>
						{title}
						{#if canSort}
							{#if column.getIsSorted() === 'desc'}
								<ArrowDownIcon />
							{:else if column.getIsSorted() === 'asc'}
								<ArrowUpIcon />
							{:else}
								<ChevronsUpDownIcon />
							{/if}
						{/if}
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content
				bind:ref={dropdownContent}
				align="center"
				class="w-80"
				onOpenAutoFocus={(event) => {
					event.preventDefault();
					const firstItem = dropdownContent?.querySelector(
						'[data-slot="dropdown-menu-item"]'
					);
					if (firstItem && firstItem instanceof HTMLElement)
						requestAnimationFrame(() => firstItem?.focus());
				}}
			>
				{#each components as Component, index (index)}
					{#if index > 0}
						<DropdownMenu.Separator />
					{/if}
					<Component />
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>

		{#if column.getIsFiltered?.()}
			<Tooltip.Root>
				<Tooltip.Trigger
					onclick={(e) => {
						e.preventDefault();
						context.clear();
					}}
				>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							class="hover:bg-card hover:text-destructive"
							size="icon"
							aria-label="Clear filter for {title}"
						>
							<FunnelXIcon />
						</Button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content>
					{@const filter = context.column.getFilterValue()}
					{#if isAdvancedFilterValue(filter)}
						Advanced filter applied: {filter.values.length} selected values
					{:else}
						Search filter applied: "{filter}"
					{/if}
					<br />
					Click to clear.
				</Tooltip.Content>
			</Tooltip.Root>
		{/if}
	</div>
{/if}
