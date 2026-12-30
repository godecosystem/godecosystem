<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Close } from '../popover';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Close> = $props();
</script>

<Close bind:ref {...restProps} data-slot="notification-close" />
