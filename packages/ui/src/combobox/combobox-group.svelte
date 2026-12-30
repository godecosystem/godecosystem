<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Group as CommandGroup } from '../command';

	let {
		ref = $bindable(null),
		'data-slot': dataSlot = 'combobox-group',
		...restProps
	}: ComponentProps<typeof CommandGroup> = $props();
</script>

<CommandGroup bind:ref data-slot={dataSlot} {...restProps} />
