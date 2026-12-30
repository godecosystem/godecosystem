<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { DialogBody } from '../dialog';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof DialogBody> = $props();
</script>

<DialogBody bind:ref data-slot="alert-dialog-body" {...restProps} />
