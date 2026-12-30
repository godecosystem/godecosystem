<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Dialog from '@repo/ui/dialog';
</script>

<Dialog.Root>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open dialog</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Confirm changes</Dialog.Title>
			<Dialog.Description>Review your changes before continuing.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Body>Changes are ready to save.</Dialog.Body>
		<Dialog.Footer>
			<Dialog.Close>Cancel</Dialog.Close>
			<Button>Save</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
