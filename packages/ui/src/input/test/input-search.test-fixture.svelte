<script lang="ts">
	import { InputSearch } from '@repo/ui/input';

	import { TooltipProvider } from '../../tooltip';

	let query = $state('career');
</script>

<TooltipProvider>
	<InputSearch aria-label="Search" bind:value={query} />
</TooltipProvider>
