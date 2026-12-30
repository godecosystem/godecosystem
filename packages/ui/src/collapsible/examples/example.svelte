<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Collapsible from '@repo/ui/collapsible';

	let open = $state(false);
</script>

<div class="w-full max-w-sm">
	<Collapsible.Root bind:open>
		<div class="flex items-center justify-between gap-4">
			<p>Project details</p>
			<Collapsible.Trigger>
				{#snippet child({ props })}
					<Button {...props}>{open ? 'Hide details' : 'Show details'}</Button>
				{/snippet}
			</Collapsible.Trigger>
		</div>
		<Collapsible.Content>
			<div class="mt-4 rounded-lg border p-4">
				<p>Everything you need to get started with your project.</p>
			</div>
		</Collapsible.Content>
	</Collapsible.Root>
</div>
