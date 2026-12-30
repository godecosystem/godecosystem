<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: NavigationMenuPrimitive.ContentProps = $props();
</script>

<NavigationMenuPrimitive.Content
	bind:ref
	data-slot="navigation-menu-content"
	class={cn(
		'data-[motion=from-end]:slide-in-from-end-8 data-[motion=from-start]:slide-in-from-start-8 data-[motion=to-end]:slide-out-to-end-8 data-[motion=to-start]:slide-out-to-start-8 data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out',
		'group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:data-[state=closed]:animate-out group-data-[viewport=false]/navigation-menu:data-[state=closed]:fade-out-0 group-data-[viewport=false]/navigation-menu:data-[state=open]:animate-in group-data-[viewport=false]/navigation-menu:data-[state=open]:fade-in-0 group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:overflow-hidden group-data-[viewport=false]/navigation-menu:rounded-sm group-data-[viewport=false]/navigation-menu:shadow-lg **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none',
		'absolute top-0 left-0 z-10 max-w-(--navigation-menu-available-width) duration-300',
		className
	)}
	{...restProps}
>
	{#if children}
		<!--
			Bits sizes the viewport from the content's first child, so this wrapper is the scroll
			container: its measured width includes any scrollbar. The height cap uses the available
			space rather than the animating viewport height so no scrollbar appears mid-transition.
		-->
		<div
			data-slot="navigation-menu-content-scroll"
			class="in-data-[slot=navigation-menu-viewport]:max-h-(--navigation-menu-available-height) in-data-[slot=navigation-menu-viewport]:overflow-y-auto in-data-[slot=navigation-menu-viewport]:overscroll-contain"
		>
			{@render children()}
		</div>
	{/if}
</NavigationMenuPrimitive.Content>
