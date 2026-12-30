<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Tooltip as TooltipPrimitive } from 'bits-ui';

	import { cn } from '..';
	import Button from '../button';
	import * as Tooltip from '../tooltip';
	import { getSearch } from './search-dialog-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		onclick = () => {},
		...restProps
	}: TooltipPrimitive.TriggerProps = $props();

	const searchContext = getSearch();
</script>

<Tooltip.Root>
	<Tooltip.Trigger
		bind:ref
		class={cn(className)}
		onclick={(event) => {
			onclick?.(event);
			searchContext.toggle();
		}}
		{...restProps}
	>
		{#snippet child({ props })}
			<Button variant="ghost" size="icon" {...props} data-slot="search-dialog-trigger">
				<SearchIcon />
			</Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content>Search</Tooltip.Content>
</Tooltip.Root>
