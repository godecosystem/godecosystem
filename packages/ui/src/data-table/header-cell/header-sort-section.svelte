<script lang="ts">
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import InfoIcon from '@lucide/svelte/icons/info';

	import * as DropdownMenu from '../../dropdown-menu';
	import Separator from '../../separator';
	import * as Tooltip from '../../tooltip';
	import { hasTableFeature } from '../data-table-feature-guard';
	import { getDataTableHeader } from './header-cell-context.svelte';

	const { column } = getDataTableHeader();
	const enabled = hasTableFeature(column.table, 'rowSortingFeature', 'HeaderSortSection');

	const items = [
		{
			title: 'Sort Asc',
			icon: ArrowUpIcon,
			action: (shiftKey: boolean) => column.toggleSorting(false, shiftKey),
			key: 'asc'
		},
		{
			title: 'Sort Desc',
			icon: ArrowDownIcon,
			action: (shiftKey: boolean) => column.toggleSorting(true, shiftKey),
			key: 'desc'
		},
		{
			title: 'Clear Sorting',
			icon: ChevronsUpDownIcon,
			action: () => column.clearSorting(),
			key: false
		}
	];
</script>

{#if enabled}
	<DropdownMenu.Label class="flex items-center justify-between gap-2">
		Sorting
		<Tooltip.Root>
			<Tooltip.Trigger>
				<InfoIcon class="text-muted-foreground" />
			</Tooltip.Trigger>
			<Tooltip.Content class="flex max-w-72 flex-col gap-3 p-3" side="right">
				<section class="grid gap-1">
					<p class="font-semibold">Quick sort</p>
					<p class="text-muted-foreground">
						Hold <kbd>Ctrl</kbd> when clicking the column header to quickly cycle sorting.
					</p>
				</section>
				<Separator />
				<section class="grid gap-1">
					<p class="font-semibold">Multi-sort</p>
					<p class="text-muted-foreground">
						Hold <kbd>Shift</kbd> when sorting to apply multisort. Use it to sort by multiple
						columns at the same time.
					</p>
				</section>
			</Tooltip.Content>
		</Tooltip.Root>
	</DropdownMenu.Label>

	{#each items as { title, icon: Icon, action, key } (String(key))}
		<DropdownMenu.CheckboxItem
			checked={key === column.getIsSorted()}
			onSelect={(event) => action('shiftKey' in event && event.shiftKey === true)}
			checkboxSide="end"
		>
			<Icon />
			{title}
		</DropdownMenu.CheckboxItem>
	{/each}
{/if}
