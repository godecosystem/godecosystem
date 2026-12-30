<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import type { WithoutChild, WithoutChildrenOrChild } from 'bits-ui';
	import type { ComponentProps, Snippet } from 'svelte';

	import { cn } from '..';
	import SelectPortal from './select-portal.svelte';
	import {
		provideSelectScrollContext,
		type SelectScrollState
	} from './select-scroll-context.svelte';

	type Props = Omit<WithoutChild<SelectPrimitive.ContentProps>, 'children'> & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof SelectPortal>>;
		children?: Snippet<[SelectScrollState]>;
	};

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 0,
		collisionPadding = 12,
		portalProps,
		children,
		preventScroll = true,
		...restProps
	}: Props = $props();

	const scroll = provideSelectScrollContext();
</script>

<SelectPortal {...portalProps}>
	<SelectPrimitive.Content
		bind:ref
		{sideOffset}
		{preventScroll}
		{collisionPadding}
		data-slot="select-content"
		class={cn(
			'bg-popover text-popover-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-end-2 data-[side=right]:slide-in-from-start-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 relative z-50 flex max-h-(--bits-select-content-available-height) min-w-32 origin-(--bits-select-content-transform-origin) flex-col overflow-hidden rounded-md border shadow-md data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
			className
		)}
		{...restProps}
	>
		{@render children?.(scroll)}
	</SelectPrimitive.Content>
</SelectPortal>
