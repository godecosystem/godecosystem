<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x';
	import { Dialog as SheetPrimitive } from 'bits-ui';

	import Button from '../button';
	import * as Tooltip from '../tooltip';

	let { ref = $bindable(null), ...restProps }: SheetPrimitive.CloseProps = $props();
</script>

<SheetPrimitive.Close bind:ref data-slot="sheet-close" {...restProps}>
	{#snippet child({ props: closeProps })}
		<Tooltip.Root>
			<Tooltip.Trigger {...closeProps}>
				{#snippet child({ props: tooltipProps })}
					<Button variant="ghost" size="icon" {...tooltipProps}>
						<XIcon />
						<span class="sr-only">Close</span>
					</Button>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content>Close</Tooltip.Content>
		</Tooltip.Root>
	{/snippet}
</SheetPrimitive.Close>
