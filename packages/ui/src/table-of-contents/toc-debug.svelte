<script lang="ts">
	import { getTOCContext } from './toc-context.svelte';

	const toc = getTOCContext();

	/**
	 * Converts IntersectionObserver rootMargin to CSS inset
	 * by reversing the signs of the values.
	 */
	function rootMarginToInset(rootMargin: IntersectionObserverInit['rootMargin']): string {
		if (!rootMargin) {
			return '0px 0px 0px 0px';
		}

		return rootMargin
			.split(' ')
			.map((value) => {
				if (value === '0' || value === '0px' || value === '0%') return '0';
				// Flip the sign: if it starts with '-', remove it; otherwise, add it.
				return value.startsWith('-') ? value.slice(1) : `-${value}`;
			})
			.join(' ');
	}
</script>

<div
	class="pointer-events-none fixed z-100 border-2 border-red-500/50"
	style={`inset: ${rootMarginToInset(toc.observerOptions?.rootMargin)};`}
></div>

{#if toc.detectIfReachedBottom}
	<div
		class="pointer-events-none fixed z-100 border-2 border-blue-500/50"
		style={`inset: ${rootMarginToInset(toc.reachedBottomObserverOptions?.rootMargin)};`}
	>
		<div class="absolute bottom-0 left-1/2 -translate-x-1/2 bg-blue-500/50 p-2 text-xs">
			Reached Bottom: {toc.reachedBottom}
		</div>
	</div>
{/if}
