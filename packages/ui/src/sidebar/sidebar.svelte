<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getSidebar } from './sidebar-context.svelte';

	type Props = WithElementRef<HTMLAttributes<HTMLElement>> & {
		side?: 'left' | 'right';
	};

	let {
		ref = $bindable(null),
		side = 'left',
		class: className,
		children,
		...restProps
	}: Props = $props();

	const sidebar = getSidebar();
</script>

<aside
	bind:this={ref}
	data-slot="sidebar"
	data-open={sidebar.open}
	data-side={side}
	class={cn(
		'group/sidebar h-full shrink-0 overflow-hidden data-[side=left]:border-r data-[side=right]:border-l',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</aside>
