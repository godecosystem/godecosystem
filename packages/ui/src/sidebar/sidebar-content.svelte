<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	type Props = WithElementRef<HTMLAttributes<HTMLElement>, HTMLDivElement> & {
		child?: Snippet<[{ props: HTMLAttributes<HTMLElement>; children?: Snippet }]>;
	};

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		...restProps
	}: Props = $props();

	const contentProps = $derived({
		'data-slot': 'sidebar-content',
		class: cn(
			'flex grow flex-col gap-4 px-4 transition-[padding,gap] group-data-[open=false]/sidebar:gap-px group-data-[open=false]/sidebar:px-2',
			className
		),
		...restProps
	});
</script>

{#if child}
	{@render child({ props: contentProps, children })}
{:else}
	<div bind:this={ref} {...contentProps}>
		{@render children?.()}
	</div>
{/if}
