<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'tailwind-variants';

	import { cn } from '..';
	import { CollapsibleTrigger } from '../collapsible';
	import { getSidebarGroup } from './sidebar-group-collapsible-context.svelte';

	type Props = {
		ref?: HTMLElement | null;
		children?: Snippet;
		child?: Snippet<[{ props: Record<string, unknown> }]>;
		class?: ClassValue;
		hasActive?: boolean;
		[key: string]: unknown;
	};

	let {
		ref = $bindable(null),
		children,
		child,
		class: className,
		hasActive = false,
		...restProps
	}: Props = $props();

	const mergedProps = $derived({
		class: cn(
			'group/sidebar-group-label text-muted-foreground flex items-center gap-2 truncate text-sm font-medium tracking-wider [&>svg]:size-4 [&>svg]:shrink-0',
			'transition-[opacity,margin]',
			'group-data-[open=false]/sidebar:pointer-events-none group-data-[open=false]/sidebar:-mt-8 group-data-[open=false]/sidebar:opacity-0',
			className
		),
		'data-slot': 'sidebar-group-label',
		'data-sidebar': 'group-label',
		...restProps
	});

	const sidebar = getSidebarGroup();

	const collapsibleProps = $derived.by(() => {
		if (!sidebar?.isCollapsible) return mergedProps;
		return {
			...mergedProps,
			'data-active': hasActive,
			class: cn(
				'hover:text-foreground hover:bg-muted data-[state=open]:text-foreground focus-visible:text-foreground h-9 px-3 transition-[opacity,margin,background-color,color,box-shadow]',
				mergedProps.class
			)
		};
	});
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else if sidebar?.isCollapsible}
	<CollapsibleTrigger bind:ref {...collapsibleProps}>
		{@render children?.()}
		<ChevronRight
			class="ml-auto transition-[rotate] group-data-[state=open]/sidebar-group-label:rotate-90"
		/>
	</CollapsibleTrigger>
{:else}
	<div bind:this={ref} {...mergedProps}>
		{@render children?.()}
	</div>
{/if}
