<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: DropdownMenuPrimitive.SubTriggerProps = $props();
</script>

<DropdownMenuPrimitive.SubTrigger
	bind:ref
	data-slot="dropdown-menu-sub-trigger"
	class={cn(
		'group flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-medium select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
		'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
		'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
		className
	)}
	{...restProps}
>
	{@render children?.()}
	<ChevronRightIcon
		class="ml-auto transition-[color,translate] group-data-[state=open]:translate-x-px"
	/>
</DropdownMenuPrimitive.SubTrigger>
