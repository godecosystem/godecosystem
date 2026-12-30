<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Trigger } from '../popover';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Trigger> = $props();
</script>

<Trigger bind:ref {...restProps} data-slot="notification-trigger" />
