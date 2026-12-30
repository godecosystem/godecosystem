<script lang="ts">
	import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../index';

	let {
		forceMount = false,
		hiddenUntilFound = true,
		animationClass,
		customChild = false
	}: {
		forceMount?: boolean;
		hiddenUntilFound?: boolean;
		animationClass?: string;
		customChild?: boolean;
	} = $props();
</script>

<Collapsible>
	<CollapsibleTrigger>Toggle details</CollapsibleTrigger>
	{#if customChild}
		<CollapsibleContent {forceMount} {hiddenUntilFound} {animationClass}>
			{#snippet child({ props, open })}
				<section {...props} hidden={!open}>Details</section>
			{/snippet}
		</CollapsibleContent>
	{:else}
		<CollapsibleContent {forceMount} {hiddenUntilFound} {animationClass}
			>Details</CollapsibleContent
		>
	{/if}
</Collapsible>
