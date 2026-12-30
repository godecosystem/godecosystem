<script lang="ts">
	import { Tooltip as TooltipPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: TooltipPrimitive.TriggerProps = $props();
</script>

<TooltipPrimitive.Trigger
	bind:ref
	data-slot="tooltip-trigger"
	class={cn('[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0', className)}
	{...restProps}
/>
