<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Tooltip from '@repo/ui/tooltip';
</script>

<Tooltip.Provider>
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props}>Hover for help</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>Get help with your project.</Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>
