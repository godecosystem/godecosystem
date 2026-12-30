<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';
	export const sidebarMenuButtonVariants = tv({
		base: 'flex w-full items-center gap-2 truncate overflow-hidden rounded-md transition-all active:translate-y-px [&>span:last-child]:truncate [&>svg]:shrink-0',
		variants: {
			variant: {
				default:
					'text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground data-[active=true]:bg-accent data-[active=true]:text-accent-foreground'
			},
			size: {
				default: 'h-9 px-3 text-sm group-data-[open=false]/sidebar:px-2.5 [&>svg]:size-4'
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	});
	export type SidebarMenuButtonVariant = VariantProps<
		typeof sidebarMenuButtonVariants
	>['variant'];
	export type SidebarMenuButtonSize = VariantProps<typeof sidebarMenuButtonVariants>['size'];
</script>

<script lang="ts">
	import { mergeProps, type WithElementRef, type WithoutChildrenOrChild } from 'bits-ui';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import * as Tooltip from '../tooltip';
	import { getSidebar } from './sidebar-context.svelte';

	type SidebarMenuButtonElement = HTMLElement;
	type SidebarMenuButtonAttributes = HTMLAttributes<HTMLElement>;

	type Props = WithElementRef<SidebarMenuButtonAttributes, SidebarMenuButtonElement> & {
		isActive?: boolean;
		href?: string;
		variant?: SidebarMenuButtonVariant;
		size?: SidebarMenuButtonSize;
		tooltipContent?: Snippet | string;
		tooltipContentProps?: WithoutChildrenOrChild<ComponentProps<typeof Tooltip.Content>>;
		child?: Snippet<[{ props: Record<string, unknown> }]>;
	};

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		variant = 'default',
		size = 'default',
		isActive = false,
		href,
		tooltipContent,
		tooltipContentProps,
		...restProps
	}: Props = $props();

	const buttonProps = $derived({
		class: cn(sidebarMenuButtonVariants({ variant, size }), className),
		'data-slot': 'sidebar-menu-button',
		'data-size': size,
		'data-active': isActive,
		...restProps
	});
</script>

{#snippet Button({ props }: { props?: Record<string, unknown> })}
	{@const mergedProps = mergeProps(buttonProps, props)}
	{#if child}
		{@render child({ props: mergedProps })}
	{:else if href}
		<a bind:this={ref} {href} {...mergedProps}>
			{@render children?.()}
		</a>
	{:else}
		<button bind:this={ref} type="button" {...mergedProps}>
			{@render children?.()}
		</button>
	{/if}
{/snippet}

{#if !tooltipContent}
	{@render Button({})}
{:else}
	{@const sidebar = getSidebar()}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render Button({ props })}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content side="right" align="center" hidden={sidebar.open} {...tooltipContentProps}>
			{#if typeof tooltipContent === 'string'}
				{tooltipContent}
			{:else if tooltipContent}
				{@render tooltipContent()}
			{/if}
		</Tooltip.Content>
	</Tooltip.Root>
{/if}
