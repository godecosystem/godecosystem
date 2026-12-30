<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';

	import { cn } from '..';
	import { dropdownMenuContentClasses } from './dropdown-menu-content.svelte';

	type Props = DropdownMenuPrimitive.SubContentProps & {
		portalProps?: DropdownMenuPrimitive.PortalProps;
	};

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 12,
		collisionPadding = 12,
		portalProps,
		...restProps
	}: Props = $props();
</script>

<DropdownMenuPrimitive.Portal {...portalProps}>
	<DropdownMenuPrimitive.SubContent
		bind:ref
		data-slot="dropdown-menu-sub-content"
		{sideOffset}
		{collisionPadding}
		class={cn(
			dropdownMenuContentClasses,
			'max-h-(--bits-menu-content-available-height) origin-(--bits-menu-content-transform-origin)',
			className
		)}
		{...restProps}
	/>
</DropdownMenuPrimitive.Portal>
