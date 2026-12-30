<script lang="ts">
	import { Select as SelectPrimitive, type WithoutChild } from 'bits-ui';

	import { cn } from '..';
	import { getSelectScrollContext } from './select-scroll-context.svelte';
	import SelectViewport from './select-viewport.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithoutChild<SelectPrimitive.ViewportProps> = $props();

	const context = getSelectScrollContext();
	let content = $state<HTMLDivElement | null>(null);

	$effect(() => {
		context.scroller = content;
		return () => {
			context.scroller = null;
		};
	});
</script>

<SelectViewport
	bind:ref
	data-slot="select-scroller"
	class={cn('min-h-0 flex-auto overflow-x-hidden overflow-y-auto', className)}
	{...restProps}
>
	<div bind:this={content} class="flex min-h-full flex-col">
		{@render children?.()}
	</div>
</SelectViewport>
