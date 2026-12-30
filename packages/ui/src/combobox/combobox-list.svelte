<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { List as CommandList } from '../command';
	import { getComboboxContext } from './combobox-context.svelte';

	let {
		ref = $bindable(null),
		'data-slot': dataSlot = 'combobox-list',
		...restProps
	}: ComponentProps<typeof CommandList> = $props();

	const context = getComboboxContext();
</script>

<CommandList
	bind:ref
	data-slot={dataSlot}
	aria-multiselectable={context.type === 'multiple' ? 'true' : undefined}
	{...restProps}
/>
