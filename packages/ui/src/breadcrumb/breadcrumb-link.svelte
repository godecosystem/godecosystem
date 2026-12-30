<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		href = undefined,
		child,
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		child?: Snippet<[{ props: HTMLAnchorAttributes }]>;
	} = $props();

	const attrs = $derived({
		'data-slot': 'breadcrumb-link',
		class: cn(
			'inline-flex items-center gap-2 rounded-md px-2 py-1 transition-[box-shadow,translate,color,background-color]',
			'hover:bg-muted text-muted-foreground hover:text-foreground hover:shadow',
			'focus-visible:bg-muted focus-visible:text-foreground',
			'active:translate-y-px',
			'[&>svg]:size-4 [&>svg]:shrink-0',
			className
		),
		href,
		...restProps
	});
</script>

{#if child}
	{@render child({ props: attrs })}
{:else}
	<a bind:this={ref} {...attrs}>
		{@render children?.()}
	</a>
{/if}
