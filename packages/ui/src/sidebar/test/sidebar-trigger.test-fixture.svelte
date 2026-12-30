<script lang="ts">
	import { TooltipProvider } from '../../tooltip';
	import { Sidebar, SidebarProvider, SidebarTrigger } from '../index';

	type Props = {
		disabled?: boolean;
		onclick?: (event: MouseEvent) => void;
	};

	let { disabled = false, onclick }: Props = $props();
</script>

<TooltipProvider>
	<SidebarProvider>
		<Sidebar />
		<SidebarTrigger
			variant="outline"
			size="icon-sm"
			class="custom-trigger"
			data-testid="custom-trigger"
			{disabled}
			{onclick}
		>
			{#snippet tooltipContent({ open })}
				{open ? 'Collapse Sidebar' : 'Expand Sidebar'}
			{/snippet}
		</SidebarTrigger>
	</SidebarProvider>
</TooltipProvider>
