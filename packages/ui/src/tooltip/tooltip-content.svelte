<script lang="ts">
	import { Tooltip as TooltipPrimitive, type WithoutChildrenOrChild } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import TooltipPortal from './tooltip-portal.svelte';

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 0,
		collisionPadding = 12,
		side = 'top',
		children,
		showArrow = true,
		arrowClasses,
		portalProps,
		...restProps
	}: TooltipPrimitive.ContentProps & {
		showArrow?: boolean;
		arrowClasses?: string;
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof TooltipPortal>>;
	} = $props();
</script>

<TooltipPortal {...portalProps}>
	<TooltipPrimitive.Content
		bind:ref
		data-slot="tooltip-content"
		{sideOffset}
		{side}
		{collisionPadding}
		class={cn(
			'bg-popover text-popover-foreground z-50 inline-flex w-fit max-w-xs origin-(--bits-tooltip-content-transform-origin) items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium drop-shadow-md',
			'data-[state=instant-open]:animate-in data-[state=instant-open]:fade-in-0 data-[state=instant-open]:zoom-in-95',
			'data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95',
			'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
			'data-[side=bottom]:slide-in-from-top-2',
			'data-[side=left]:slide-in-from-right-2',
			'data-[side=right]:slide-in-from-left-2',
			'data-[side=top]:slide-in-from-bottom-2',
			className
		)}
		{...restProps}
	>
		{@render children?.()}
		{#if showArrow}
			<TooltipPrimitive.Arrow>
				{#snippet child({ props })}
					<div
						data-slot="tooltip-arrow"
						aria-hidden="true"
						class={cn(
							'bg-popover z-50 size-2.5 rotate-45 border [clip-path:polygon(0_100%,100%_0,100%_100%)]',
							'data-[side=top]:translate-x-[calc(50%+2px)] data-[side=top]:-translate-y-[calc(25%)]',
							'data-[side=bottom]:-translate-x-[calc(50%-2px)] data-[side=bottom]:translate-y-[calc(25%+1px)]',
							'data-[side=right]:translate-x-3/4 data-[side=right]:translate-y-1/2',
							'data-[side=left]:translate-x-0 data-[side=left]:-translate-y-1/4',
							arrowClasses
						)}
						{...props}
					></div>
				{/snippet}
			</TooltipPrimitive.Arrow>
		{/if}
	</TooltipPrimitive.Content>
</TooltipPortal>
