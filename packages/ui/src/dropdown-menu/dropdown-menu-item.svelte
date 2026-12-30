<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const dropdownMenuItemVariants = tv({
		base: 'group/dropdown-menu-item flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-medium transition-[translate,box-shadow] select-none active:translate-y-px data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
		variants: {
			variant: {
				default: 'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
				destructive: 'text-destructive data-highlighted:bg-destructive/10'
			}
		},
		defaultVariants: { variant: 'default' }
	});

	export type DropdownMenuItemVariant = VariantProps<typeof dropdownMenuItemVariants>['variant'];
</script>

<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';

	import { cn } from '..';

	type Props = DropdownMenuPrimitive.ItemProps & {
		variant?: DropdownMenuItemVariant;
	};

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		...restProps
	}: Props = $props();
</script>

<DropdownMenuPrimitive.Item
	bind:ref
	data-slot="dropdown-menu-item"
	data-variant={variant}
	class={cn(dropdownMenuItemVariants({ variant }), className)}
	{...restProps}
/>
