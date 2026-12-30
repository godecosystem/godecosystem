<script lang="ts">
	import type { TableFeatures } from '@tanstack/svelte-table';

	import Checkbox from '../../checkbox';
	import { hasTableFeature } from '../data-table-feature-guard';

	type SelectionTable = {
		options: { features?: TableFeatures };
		getIsAllRowsSelected: () => boolean;
		getIsSomeRowsSelected: () => boolean;
		toggleAllRowsSelected: () => void;
	};

	let { table }: { table: SelectionTable } = $props();
	const enabled = hasTableFeature(() => table, 'rowSelectionFeature', 'SelectionHeader');
</script>

{#if enabled}
	<Checkbox
		checked={table.getIsAllRowsSelected()}
		indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
		onCheckedChange={() => table.toggleAllRowsSelected()}
		aria-label="Select all rows"
	/>
{/if}
