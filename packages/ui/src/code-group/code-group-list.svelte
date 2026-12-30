<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import { cn } from '..';
	import TabsList from '../tabs/tabs-list.svelte';
	import CodeGroupIndicator from './code-group-indicator.svelte';

	type Props = TabsPrimitive.ListProps & { showIndicator?: boolean };

	let {
		ref = $bindable(null),
		class: className,
		children,
		showIndicator = false,
		...restProps
	}: Props = $props();
</script>

<TabsList
	bind:ref
	data-slot="code-group-list"
	class={cn('rounded-none border-0 bg-transparent p-0 shadow-none', className)}
	{...restProps}
>
	{#if showIndicator}
		<CodeGroupIndicator />
	{/if}
	{@render children?.()}
</TabsList>
