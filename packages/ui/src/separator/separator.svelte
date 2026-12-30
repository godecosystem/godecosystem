<script lang="ts">
	import { Separator as SeparatorPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		'data-slot': dataSlot = 'separator',
		...restProps
	}: SeparatorPrimitive.RootProps = $props();
</script>

<SeparatorPrimitive.Root
	bind:ref
	data-slot={dataSlot}
	class={cn(
		'bg-border shrink-0 rounded-full',
		'data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full',
		'data-[orientation=vertical]:h-6 data-[orientation=vertical]:w-px',
		className
	)}
	{...restProps}
/>
