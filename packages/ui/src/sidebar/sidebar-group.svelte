<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	import { cn } from '..';
	import { Collapsible } from '../collapsible';
	import { setSidebarGroup } from './sidebar-group-collapsible-context.svelte';

	type Props = {
		ref?: HTMLElement | null;
		class?: ClassValue;
		children?: Snippet;
		[key: string]: unknown;
	} & ({ collapsible: true; open?: boolean } | { collapsible?: false; open?: never });

	let {
		ref = $bindable(null),
		collapsible = false,
		open = $bindable(true),
		class: className,
		children,
		...restProps
	}: Props = $props();

	const mergedProps = $derived({
		'data-slot': 'sidebar-group',
		class: cn('flex w-full flex-col', className),
		...restProps
	});

	setSidebarGroup({
		getIsCollapsible: () => collapsible
	});
</script>

{#if collapsible}
	<Collapsible bind:ref bind:open {...mergedProps}>
		{@render children?.()}
	</Collapsible>
{:else}
	<div bind:this={ref} {...mergedProps}>
		{@render children?.()}
	</div>
{/if}
