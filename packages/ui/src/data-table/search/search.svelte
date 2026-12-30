<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	import { cn } from '../..';
	import { SearchInput } from '../../input';
	import { getDataTable } from '../data-table-context.svelte';
	import { hasTableFeature } from '../data-table-feature-guard';

	let { class: className }: { class?: ClassValue } = $props();

	const { table } = getDataTable();
	const enabled = hasTableFeature(table, 'globalFilteringFeature', 'Search');
</script>

{#if enabled}
	<SearchInput
		data-slot="data-table-global-search"
		name="data-table-global-search"
		placeholder="Search All..."
		value={table.atoms.globalFilter.get() ?? ''}
		oninput={(e) => table.setGlobalFilter(e.currentTarget.value)}
		class={cn('bg-card', className)}
	/>
{/if}
