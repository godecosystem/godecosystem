<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import { cn } from '..';
	import TabsIndicator from './tabs-indicator.svelte';
	import './tabs.css';

	type Props = TabsPrimitive.ListProps & { showIndicator?: boolean };

	let {
		ref = $bindable(null),
		class: className,
		children,
		showIndicator = false,
		...restProps
	}: Props = $props();
</script>

<TabsPrimitive.List
	bind:ref
	data-slot="tabs-list"
	class={cn(
		'bg-muted relative inline-flex w-fit items-center justify-center rounded-md border p-1 shadow',
		className
	)}
	{...restProps}
>
	{#if showIndicator}
		<TabsIndicator />
	{/if}
	{@render children?.()}
</TabsPrimitive.List>
