<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { DialogFooter } from '../dialog';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof DialogFooter> = $props();
</script>

<DialogFooter bind:ref data-slot="alert-dialog-footer" {...restProps} />
