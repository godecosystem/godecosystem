<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Trigger as PopoverTrigger } from '../popover';

	let {
		ref = $bindable(null),
		'data-slot': dataSlot = 'combobox-trigger',
		...restProps
	}: ComponentProps<typeof PopoverTrigger> = $props();
</script>

<PopoverTrigger bind:ref data-slot={dataSlot} {...restProps} />
