<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui';
	import type { WithoutChild, WithoutChildrenOrChild } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	import SelectContainer from './select-container.svelte';
	import SelectFooter from './select-footer.svelte';
	import SelectHeader from './select-header.svelte';
	import SelectPortal from './select-portal.svelte';
	import SelectScrollDownButton from './select-scroll-down-button.svelte';
	import SelectScrollUpButton from './select-scroll-up-button.svelte';
	import SelectScroller from './select-scroller.svelte';

	let {
		ref = $bindable(null),
		children: contentChildren,
		...restProps
	}: WithoutChild<SelectPrimitive.ContentProps> & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof SelectPortal>>;
	} = $props();
</script>

<SelectContainer bind:ref {...restProps}>
	{#snippet children(scroll)}
		<SelectScroller>
			<SelectHeader class="h-2">
				{#if scroll.canScrollUp}
					<div class="bg-popover pointer-events-auto p-2">
						<SelectScrollUpButton />
					</div>
				{/if}
			</SelectHeader>
			<div class="flex-auto shrink-0 px-2">
				{@render contentChildren?.()}
			</div>
			<SelectFooter class="flex h-2 flex-col justify-end">
				{#if scroll.canScrollDown}
					<div class="bg-popover pointer-events-auto p-2">
						<SelectScrollDownButton />
					</div>
				{/if}
			</SelectFooter>
		</SelectScroller>
	{/snippet}
</SelectContainer>
