<script lang="ts">
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { cn } from '@repo/ui';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	import { getSafeMarkdownHref } from './safe-href';

	let { href, class: className, children, ...restProps }: HTMLAnchorAttributes = $props();

	const safeHref = $derived(getSafeMarkdownHref(href));
	const isExternal = $derived(
		Boolean(safeHref && !safeHref.startsWith('/') && !safeHref.startsWith('#'))
	);
</script>

<a
	{...restProps}
	class={cn(
		isExternal && 'inline-flex flex-wrap items-center gap-1',
		'text-primary underline-offset-2 hover:underline',
		className
	)}
	href={safeHref}
	target={isExternal ? '_blank' : undefined}
	rel={isExternal ? 'noopener noreferrer' : undefined}
>
	{@render children?.()}
	{#if isExternal}
		<ExternalLink class="size-[1em] shrink-0" />
	{/if}
</a>
