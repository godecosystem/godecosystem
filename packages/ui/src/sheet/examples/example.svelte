<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Sheet from '@repo/ui/sheet';
	import { Dialog } from 'bits-ui';
</script>

<Sheet.Root>
	<Sheet.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open settings</Button>
		{/snippet}
	</Sheet.Trigger>
	<Sheet.Content side="right">
		<Dialog.Title>Settings</Dialog.Title>
		<Dialog.Description>Manage your preferences.</Dialog.Description>
		<Sheet.Close />
	</Sheet.Content>
</Sheet.Root>
