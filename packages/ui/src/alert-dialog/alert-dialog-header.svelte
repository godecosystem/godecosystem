<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { DialogHeader } from '../dialog';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof DialogHeader> = $props();
</script>

<DialogHeader bind:ref data-slot="alert-dialog-header" {...restProps} />
