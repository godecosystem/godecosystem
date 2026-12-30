<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';

	import { cn } from '..';
	import {
		type NavigationMenuPositionProps,
		setNavigationMenuContext
	} from './navigation-menu-context.svelte';
	import NavigationMenuViewport from './navigation-menu-viewport.svelte';

	let {
		ref = $bindable(null),
		value = $bindable(''),
		class: className,
		viewport = true,
		anchor,
		side,
		sideOffset,
		align,
		alignOffset,
		collisionPadding,
		arrowPadding,
		showArrow,
		arrowClasses,
		children,
		...restProps
	}: NavigationMenuPrimitive.RootProps &
		NavigationMenuPositionProps & {
			viewport?: boolean;
		} = $props();

	setNavigationMenuContext({
		get root() {
			return ref;
		},
		get value() {
			return value;
		}
	});
</script>

<NavigationMenuPrimitive.Root
	bind:ref
	bind:value
	delayDuration={0}
	data-slot="navigation-menu"
	data-viewport={viewport}
	class={cn('group/navigation-menu relative justify-self-center', className)}
	{...restProps}
>
	{@render children?.()}

	{#if viewport}
		<NavigationMenuViewport
			{anchor}
			{side}
			{sideOffset}
			{align}
			{alignOffset}
			{collisionPadding}
			{arrowPadding}
			{showArrow}
			{arrowClasses}
		/>
	{/if}
</NavigationMenuPrimitive.Root>
