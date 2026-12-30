<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		active = false,
		...restProps
	}: NavigationMenuPrimitive.LinkProps = $props();
</script>

<NavigationMenuPrimitive.Link
	bind:ref
	{active}
	data-slot="navigation-menu-link"
	class={cn(
		'flex h-9 items-center rounded-sm px-2 text-sm font-medium transition-[color,background-color,box-shadow,outline-color]',
		'hover:bg-muted focus-visible:bg-muted',
		className
	)}
	{...restProps}
/>
