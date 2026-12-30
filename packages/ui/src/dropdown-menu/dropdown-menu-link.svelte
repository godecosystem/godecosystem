<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from 'bits-ui';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import DropdownMenuItem, { type DropdownMenuItemVariant } from './dropdown-menu-item.svelte';

	type Props = DropdownMenuPrimitive.ItemProps & {
		variant?: DropdownMenuItemVariant;
		href: string;
		target?: HTMLAnchorAttributes['target'];
		rel?: HTMLAnchorAttributes['rel'];
	};

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		href,
		target,
		rel,
		children,
		...restProps
	}: Props = $props();
</script>

<DropdownMenuItem bind:ref data-variant={variant} {variant} class={className} {...restProps}>
	{#snippet child({ props })}
		<a {href} {target} {rel} {...props}>
			{@render children?.()}
		</a>
	{/snippet}
</DropdownMenuItem>
