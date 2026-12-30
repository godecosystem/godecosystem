<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import * as Alert from '@repo/ui/alert';

	let description: HTMLParagraphElement | null = $state(null);
</script>

<Alert.Root variant="info" role="status" class="custom-alert" data-testid="notice">
	<Alert.Header class="custom-header">
		<InfoIcon aria-hidden="true" />
		<Alert.Title class="custom-title">Information</Alert.Title>
	</Alert.Header>
	<Alert.Description bind:ref={description} class="custom-description">
		Changes are saved.
	</Alert.Description>
</Alert.Root>
<span>{description?.tagName}</span>
