<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getTOCContext, type TOCItem } from './toc-context.svelte';

	type Props = Omit<HTMLAnchorAttributes, 'href' | 'aria-current'> & { entry: TOCItem };

	let { class: className, children, entry, style, ...restProps }: Props = $props();

	const toc = getTOCContext();

	const isActive = $derived(toc.activeKey === entry.id);
	const isActiveParent = $derived(toc.activeItem?.parents.has(entry.id) ?? false);
</script>

<a
	href={`#${encodeURIComponent(entry.id)}`}
	data-slot="toc-link"
	data-level={entry.level}
	data-active={isActive ? '' : undefined}
	data-active-parent={isActiveParent ? '' : undefined}
	aria-current={isActive ? 'location' : undefined}
	style={`--toc-level: ${entry.level}; ${style ?? ''}`}
	class={cn(
		'text-muted-foreground block border-s py-1 text-sm transition-[color,border-color,box-shadow,translate]',
		'hover:text-foreground hover:border-foreground',
		'data-active:text-foreground data-active:border-primary data-active:font-medium',
		'data-active-parent:text-foreground data-active-parent:border-primary/75',
		'active:translate-y-px',
		'ps-[calc(var(--toc-level)*1rem)]',
		className
	)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		{entry.text}
	{/if}
</a>
