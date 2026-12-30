<script lang="ts">
	import BoldIcon from '@lucide/svelte/icons/bold';
	import { Toggle } from '@repo/ui/toggle';

	let bold = $state(false);
</script>

<Toggle bind:pressed={bold}>
	<BoldIcon />
</Toggle>
