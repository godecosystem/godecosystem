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
		<SidebarTrigger variant="outline" size="sm" {disabled} {onclick}>
			{#snippet trigger({ props, open })}
				<button type="button" {...props}>{open ? 'Collapse' : 'Expand'}</button>
			{/snippet}
			{#snippet tooltipContent({ open })}
				{open ? 'Collapse Sidebar' : 'Expand Sidebar'}
			{/snippet}
		</SidebarTrigger>
	</SidebarProvider>
</TooltipProvider>
