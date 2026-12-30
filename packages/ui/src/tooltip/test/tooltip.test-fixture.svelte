<script>
	import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../index';

	let { showArrow = true } = $props();
</script>

<TooltipProvider>
	<Tooltip open>
		<TooltipTrigger>Help</TooltipTrigger>
		<TooltipContent {showArrow}>Helpful information</TooltipContent>
	</Tooltip>
</TooltipProvider>
