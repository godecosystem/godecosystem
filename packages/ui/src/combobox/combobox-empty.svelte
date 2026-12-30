<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Empty as CommandEmpty } from '../command';

	let {
		ref = $bindable(null),
		'data-slot': dataSlot = 'combobox-empty',
		...restProps
	}: ComponentProps<typeof CommandEmpty> = $props();
</script>

<CommandEmpty bind:ref data-slot={dataSlot} {...restProps} />
