<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';

	import * as DropdownMenu from '../../dropdown-menu';
	import { SearchInput } from '../../input';
	import Separator from '../../separator';
	import Switch from '../../switch';
	import * as Tooltip from '../../tooltip';
	import { hasTableFeature } from '../data-table-feature-guard';
	import HeaderAdvancedFilterSection from './header-advanced-filter-section.svelte';
	import { getDataTableHeader } from './header-cell-context.svelte';

	const context = getDataTableHeader();
	const { column } = context;
	const { table } = column;
	const enabled = hasTableFeature(table, 'columnFilteringFeature', 'HeaderSearchSection');
	const advancedAllowed = $derived(column.columnDef.meta?.advancedFilter !== false);
	const facetingEnabled = $derived(
		context.advanced &&
			hasTableFeature(table, 'columnFacetingFeature', 'HeaderAdvancedFilterSection') &&
			hasTableFeature(table, 'facetedRowModel', 'HeaderAdvancedFilterSection') &&
			hasTableFeature(table, 'facetedUniqueValues', 'HeaderAdvancedFilterSection')
	);
</script>

{#if enabled}
	<div
		role="presentation"
		onkeydown={(event) => {
			// Keep form navigation and typing out of the menu's keyboard handlers.
			if (event.key !== 'Escape') event.stopPropagation();
		}}
	>
		<DropdownMenu.Label class="flex items-center justify-between gap-2">
			{context.advanced ? 'Search Values' : 'Search Column'}
			<Tooltip.Root>
				<Tooltip.Trigger aria-label="About column filtering">
					<InfoIcon class="text-muted-foreground" />
				</Tooltip.Trigger>
				<Tooltip.Content class="flex max-w-72 flex-col gap-3 p-3" side="right">
					<section class="grid gap-1">
						<p class="font-semibold">Quick search</p>
						<p class="text-muted-foreground">
							Filter this column by matching text as you type.
						</p>
					</section>
					{#if advancedAllowed}
						<Separator />
						<section class="grid gap-1">
							<p class="font-semibold">Advanced filtering</p>
							<p class="text-muted-foreground">
								Browse distinct values and their counts. Search narrows the list;
								select values and choose Apply to filter the table.
							</p>
							<p class="text-muted-foreground">
								Cancel discards checkbox changes. Switching modes keeps each mode's
								settings.
							</p>
						</section>
						<Separator />
						<section class="grid gap-1">
							<p class="font-semibold">Keep existing selections</p>
							<p class="text-muted-foreground">
								While searching, Apply uses checked matches. Choose Add current
								selection to filter to keep values already applied.
							</p>
						</section>
					{/if}
				</Tooltip.Content>
			</Tooltip.Root>
		</DropdownMenu.Label>

		{#if advancedAllowed}
			<label class="-mt-2 flex items-center justify-between gap-2 p-2 text-sm">
				Advanced filtering
				<Switch
					checked={context.advanced}
					aria-label="Advanced filtering"
					onCheckedChange={(checked) => context.setMode(checked)}
				/>
			</label>
		{/if}
		<div class="-mt-2 flex flex-col gap-2 p-2">
			<SearchInput
				name="search-{column.id.replaceAll(' ', '-').toLowerCase()}"
				placeholder={context.advanced ? 'Search values...' : 'Quick Search...'}
				value={context.advanced ? context.search : (column.getFilterValue() ?? '')}
				oninput={(e) => {
					if (context.advanced) context.search = e.currentTarget.value;
					else {
						context.quickSearchValue = e.currentTarget.value;
						column.setFilterValue(e.currentTarget.value);
					}
				}}
				data-dropdown-menu-item=""
				data-slot="dropdown-menu-item"
			/>
			{#if context.advanced}
				{#if facetingEnabled}
					<HeaderAdvancedFilterSection />
				{:else}
					<p role="alert" class="text-destructive px-2 py-2 text-sm">
						Advanced filtering requires column faceting, a faceted row model, and
						faceted unique values.
					</p>
				{/if}
			{/if}
		</div>
	</div>
{/if}
