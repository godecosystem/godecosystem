<script lang="ts">
	import PanelLeftCloseIcon from '@lucide/svelte/icons/panel-left-close';
	import PanelLeftOpenIcon from '@lucide/svelte/icons/panel-left-open';
	import type { Snippet } from 'svelte';

	import { cn } from '..';
	import { Button, type ButtonProps, buttonVariants } from '../button';
	import * as Tooltip from '../tooltip';
	import { getSidebar } from './sidebar-context.svelte';

	type Props = Omit<Tooltip.TriggerProps, 'child' | 'children'> &
		Pick<ButtonProps, 'variant' | 'size'> & {
			tooltipContent?: Snippet<[{ open: boolean }]>;
			trigger?: Snippet<
				[
					{
						props: Parameters<NonNullable<Tooltip.TriggerProps['child']>>[0]['props'];
						open: boolean;
					}
				]
			>;
		};

	let {
		class: className,
		onclick,
		variant = 'ghost',
		size = 'icon',
		tooltipContent,
		trigger,
		...restProps
	}: Props = $props();

	const sidebar = getSidebar();

	type ClickEvent = Parameters<NonNullable<Props['onclick']>>[0];

	function handleClick(event: ClickEvent) {
		sidebar.toggle();
		onclick?.(event);
	}
</script>

<Tooltip.Root disableCloseOnTriggerClick>
	<Tooltip.Trigger
		aria-label={sidebar.open ? 'Close Sidebar' : 'Open Sidebar'}
		class={cn(buttonVariants({ variant, size }), className)}
		{...restProps}
		onclick={handleClick}
	>
		{#snippet child({ props })}
			{#if trigger}
				{@render trigger({ props, open: sidebar.open })}
			{:else}
				<Button type="button" {variant} {size} {...props}>
					{#if sidebar.open}
						<PanelLeftCloseIcon />
					{:else}
						<PanelLeftOpenIcon />
					{/if}
				</Button>
			{/if}
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content>
		{#if tooltipContent}
			{@render tooltipContent({ open: sidebar.open })}
		{:else if sidebar.open}
			Close Sidebar
		{:else}
			Open Sidebar
		{/if}
	</Tooltip.Content>
</Tooltip.Root>
