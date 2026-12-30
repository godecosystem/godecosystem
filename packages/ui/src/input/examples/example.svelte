<script lang="ts">
	import * as Input from '@repo/ui/input';
	import { TooltipProvider } from '@repo/ui/tooltip';

	let name = $state('');
	let password = $state('');
	let query = $state('');
	let quantity = $state<number | undefined>(1);
</script>

<TooltipProvider>
	<div class="grid w-full max-w-sm gap-3">
		<Input.Root aria-label="Name" bind:value={name} placeholder="Name" />
		<Input.NumberInput aria-label="Quantity" bind:value={quantity} min={0} max={10} />
		<Input.Password aria-label="Password" bind:value={password} />
		<Input.Search aria-label="Search" bind:value={query} />
	</div>
</TooltipProvider>
