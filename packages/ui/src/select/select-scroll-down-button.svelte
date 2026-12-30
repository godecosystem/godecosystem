<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getSelectScrollContext } from './select-scroll-context.svelte';

	type Props = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
			delay?: (tick: number) => number;
		}
	>;

	let {
		ref = $bindable(null),
		class: className,
		delay,
		onpointerenter,
		onpointerdown,
		onpointerleave,
		onpointercancel,
		onpointerup,
		...restProps
	}: Props = $props();

	const context = getSelectScrollContext();
	$effect(() => () => context.stop(1));
</script>

<div
	bind:this={ref}
	data-slot="select-scroll-down-button"
	aria-hidden="true"
	class={cn(
		'hover:bg-muted flex cursor-default items-center justify-center rounded-md py-1 transition-[background-color]',
		className
	)}
	{...restProps}
	onpointerenter={(event) => {
		onpointerenter?.(event);
		if (!event.defaultPrevented) context.start(1, delay);
	}}
	onpointerdown={(event) => {
		onpointerdown?.(event);
		if (!event.defaultPrevented) {
			event.preventDefault();
			context.start(1, delay);
		}
	}}
	onpointerleave={(event) => {
		onpointerleave?.(event);
		context.stop();
	}}
	onpointercancel={(event) => {
		onpointercancel?.(event);
		context.stop();
	}}
	onpointerup={(event) => {
		onpointerup?.(event);
		if (event.pointerType !== 'mouse') context.stop();
	}}
>
	<ChevronDownIcon class="size-4" />
</div>
