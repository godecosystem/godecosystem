<script lang="ts">
	import type { TableFeatures } from '@tanstack/svelte-table';

	import Checkbox from '../../checkbox';
	import { hasTableFeature } from '../data-table-feature-guard';

	type SelectionRow = {
		table: { options: { features?: TableFeatures } };
		getCanSelect: () => boolean;
		getIsSelected: () => boolean;
		toggleSelected: () => void;
	};

	let { row }: { row: SelectionRow } = $props();
	const enabled = hasTableFeature(() => row.table, 'rowSelectionFeature', 'SelectionCell');
</script>

{#if enabled && row.getCanSelect()}
	<Checkbox
		checked={row.getIsSelected()}
		onCheckedChange={() => row.toggleSelected()}
		aria-label="Select row"
	/>
{/if}
