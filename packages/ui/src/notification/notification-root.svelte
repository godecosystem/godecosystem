<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Root } from '../popover';

	let { open = $bindable(false), ...restProps }: ComponentProps<typeof Root> = $props();
</script>

<Root bind:open {...restProps} />
