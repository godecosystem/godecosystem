<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		active = false,
		children,
		...restProps
	}: NavigationMenuPrimitive.LinkProps = $props();
</script>

<NavigationMenuPrimitive.Link
	bind:ref
	{active}
	data-slot="navigation-menu-content-link"
	class={cn(
		'group hover:bg-muted focus-visible:bg-muted flex items-center gap-2 rounded-sm p-2 text-sm transition-[color,background-color,box-shadow,outline-color,translate] active:translate-y-px',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</NavigationMenuPrimitive.Link>
