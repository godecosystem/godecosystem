<script lang="ts">
	import { Select as SelectPrimitive, type WithoutChild } from 'bits-ui';

	import { cn } from '..';
	import { getSelectScrollContext } from './select-scroll-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithoutChild<SelectPrimitive.ViewportProps> = $props();

	const context = getSelectScrollContext();
	$effect(() => {
		context.viewport = ref;
		return () => {
			context.viewport = null;
		};
	});
</script>

<SelectPrimitive.Viewport
	bind:ref
	data-slot="select-viewport"
	class={cn(
		'min-h-0 w-full min-w-(--bits-select-anchor-width) scrollbar-thin! [&::-webkit-scrollbar]:block! [&::-webkit-scrollbar]:w-2',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</SelectPrimitive.Viewport>
