<script lang="ts">
	import { Popover as PopoverPrimitive, type WithoutChildrenOrChild } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import PopoverPortal from './popover-portal.svelte';

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 4,
		collisionPadding = 12,
		align = 'center',
		portalProps,
		...restProps
	}: PopoverPrimitive.ContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof PopoverPortal>>;
	} = $props();
</script>

<PopoverPortal {...portalProps}>
	<PopoverPrimitive.Content
		bind:ref
		data-slot="popover-content"
		{sideOffset}
		{collisionPadding}
		{align}
		class={cn(
			'bg-popover text-popover-foreground z-50 flex min-w-32 flex-col gap-4 overflow-auto rounded-md border p-4 shadow-md outline-none',
			'max-h-(--bits-popover-content-available-height) origin-(--bits-popover-content-transform-origin)',
			'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
			'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
			'data-[side=bottom]:slide-in-from-top-2',
			'data-[side=left]:slide-in-from-right-2',
			'data-[side=right]:slide-in-from-left-2',
			'data-[side=top]:slide-in-from-bottom-2',
			className
		)}
		{...restProps}
	/>
</PopoverPortal>
