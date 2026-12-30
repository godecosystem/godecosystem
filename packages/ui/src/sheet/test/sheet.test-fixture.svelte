<script lang="ts">
	import * as Sheet from '@repo/ui/sheet';
	import { TooltipProvider } from '@repo/ui/tooltip';
	import { Dialog } from 'bits-ui';

	import type { Side } from '../sheet-content.svelte';

	let { side = 'right' }: { side?: Side } = $props();
	let open = $state(false);
</script>

<TooltipProvider>
	<Sheet.Root bind:open>
		<Sheet.Trigger>Open settings</Sheet.Trigger>
		<Sheet.Content {side}>
			<Dialog.Title>Settings</Dialog.Title>
			<Dialog.Description>Manage your preferences.</Dialog.Description>
			<Sheet.Close />
		</Sheet.Content>
	</Sheet.Root>
</TooltipProvider>
<p data-testid="open-state">{open ? 'open' : 'closed'}</p>
