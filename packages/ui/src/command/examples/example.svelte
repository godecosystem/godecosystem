<script lang="ts">
	import * as Command from '@repo/ui/command';
</script>

<Command.Root label="Actions">
	<Command.Input aria-label="Search actions" placeholder="Search..." />
	<Command.List>
		<Command.Empty>No matching actions.</Command.Empty>
		<Command.Group heading="Documents">
			<Command.Item value="new" onSelect={() => console.log('New')}>New document</Command.Item
			>
		</Command.Group>
	</Command.List>
</Command.Root>
