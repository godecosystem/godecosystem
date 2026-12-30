<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Popover from '@repo/ui/popover';
</script>

<Popover.Root>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Open details</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content role="dialog" aria-label="Details">
		<Popover.Title>Details</Popover.Title>
		<Popover.Description>Contextual information.</Popover.Description>
		<Popover.Close>
			{#snippet child({ props })}
				<Button {...props}>Close</Button>
			{/snippet}
		</Popover.Close>
	</Popover.Content>
</Popover.Root>
