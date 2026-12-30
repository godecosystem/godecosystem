<script lang="ts">
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';

	import * as DropdownMenu from '../../dropdown-menu';
	import { hasTableFeature } from '../data-table-feature-guard';
	import { getDataTableHeader } from './header-cell-context.svelte';

	const { column } = getDataTableHeader();
	const enabled = hasTableFeature(column.table, 'columnVisibilityFeature', 'HeaderHideSection');
</script>

{#if enabled}
	<DropdownMenu.Item onclick={() => column.toggleVisibility(false)}>
		<EyeOffIcon />
		Hide
	</DropdownMenu.Item>
{/if}
