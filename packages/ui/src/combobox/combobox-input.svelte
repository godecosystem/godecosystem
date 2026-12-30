<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Input as CommandInput } from '../command';

	let {
		ref = $bindable(null),
		value = $bindable(''),
		'data-slot': dataSlot = 'combobox-input',
		...restProps
	}: ComponentProps<typeof CommandInput> = $props();
</script>

<CommandInput bind:ref bind:value data-slot={dataSlot} {...restProps} />
