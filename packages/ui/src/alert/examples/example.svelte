<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import * as Alert from '@repo/ui/alert';
</script>

<Alert.Root variant="info" role="status">
	<Alert.Header>
		<InfoIcon aria-hidden="true" />
		<Alert.Title>Information</Alert.Title>
	</Alert.Header>
	<Alert.Description>Your changes will be saved automatically.</Alert.Description>
</Alert.Root>
