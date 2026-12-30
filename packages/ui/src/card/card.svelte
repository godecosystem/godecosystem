<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	type CardProps = WithElementRef<HTMLAttributes<HTMLElement>> & {
		child?: Snippet<[{ props: HTMLAttributes<HTMLElement> }]>;
	};

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		...restProps
	}: CardProps = $props();

	const cardProps = $derived({
		...restProps,
		'data-slot': 'card',
		class: cn(
			'bg-card text-card-foreground flex flex-col gap-6 overflow-clip rounded-lg border py-6 shadow-lg',
			className
		)
	});
</script>

{#if child}
	{@render child({ props: cardProps })}
{:else}
	<div bind:this={ref} {...cardProps}>
		{@render children?.()}
	</div>
{/if}
