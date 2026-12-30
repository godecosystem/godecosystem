<script lang="ts" module>
	import { cubicOut } from 'svelte/easing';
	import { slide } from 'svelte/transition';
	import type { SlideParams, TransitionConfig } from 'svelte/transition';

	function createSlide(defaultParams: SlideParams = {}) {
		return (node: Element, params: SlideParams = {}): TransitionConfig => {
			return slide(node, { ...defaultParams, ...params });
		};
	}

	export const collapsibleSlide = createSlide({ duration: 300, axis: 'y', easing: cubicOut });
</script>

<script lang="ts">
	import { Collapsible as CollapsiblePrimitive } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		animationClass = 'data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down',
		child: childSnippet,
		children,
		...restProps
	}: CollapsiblePrimitive.ContentProps & { animationClass?: string } = $props();
</script>

<CollapsiblePrimitive.Content
	bind:ref
	hiddenUntilFound
	data-slot="collapsible-content"
	class={cn(animationClass, 'animation-duration-300 ease-in-out', 'overflow-hidden', className)}
	{...restProps}
>
	{#snippet child({ props, open })}
		{#if childSnippet}
			{@render childSnippet({ props, open })}
		{:else}
			<div {...props}>
				{@render children?.()}
			</div>
		{/if}
	{/snippet}
</CollapsiblePrimitive.Content>
