<script lang="ts">
	import * as Card from '@repo/ui/card';
	import * as Tabs from '@repo/ui/tabs';

	let {
		activationMode = 'manual',
		showIndicator = true
	}: { activationMode?: 'manual' | 'automatic'; showIndicator?: boolean } = $props();

	let value = $state('blocks');
</script>

<div class="w-full max-w-lg">
	<Tabs.Root bind:value {activationMode}>
		<Tabs.List aria-label="Editor options" {showIndicator}>
			<Tabs.Trigger value="blocks">Blocks</Tabs.Trigger>
			<Tabs.Trigger value="properties">Properties</Tabs.Trigger>
		</Tabs.List>
		<Tabs.Content value="blocks">
			<Card.Root>
				<Card.Header>
					<Card.Title>Blocks</Card.Title>
					<Card.Description>Choose a block to add to your page.</Card.Description>
				</Card.Header>
				<Card.Content>Text, images, and buttons are ready to use.</Card.Content>
			</Card.Root>
		</Tabs.Content>
		<Tabs.Content value="properties">
			<Card.Root>
				<Card.Header>
					<Card.Title>Properties</Card.Title>
					<Card.Description>Adjust the selected block.</Card.Description>
				</Card.Header>
				<Card.Content>Select a block to see its properties.</Card.Content>
			</Card.Root>
		</Tabs.Content>
	</Tabs.Root>
</div>
