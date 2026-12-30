<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Loading as CommandLoading } from '../command';

	let {
		ref = $bindable(null),
		'data-slot': dataSlot = 'combobox-loading',
		...restProps
	}: ComponentProps<typeof CommandLoading> = $props();
</script>

<CommandLoading bind:ref data-slot={dataSlot} {...restProps} />
