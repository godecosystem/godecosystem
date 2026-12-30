<script lang="ts">
	import { Switch } from '@repo/ui/switch';

	let enabled = $state(false);
</script>

<Switch bind:checked={enabled} aria-label="Enable notifications" />
