<script lang="ts">
	import LinkIcon from '@lucide/svelte/icons/link';
	import { cn } from '@repo/ui';
	import { Button } from '@repo/ui/button';

	import type { HeadingLevel, HeadingProps } from './types.js';

	let {
		element,
		id,
		children,
		showPermalink = true,
		class: className,
		...restProps
	}: HeadingProps & { element?: HeadingLevel } = $props();
</script>

<svelte:element
	this={element}
	{...restProps}
	{id}
	class={cn('group relative isolate w-fit font-bold', className)}
>
	{#if id && showPermalink}
		<span
			class="absolute top-1/2 left-0 hidden -translate-x-full -translate-y-1/2 pr-4 lg:block"
		>
			<Button
				variant="outline"
				size="icon-sm"
				href={`#${encodeURIComponent(id)}`}
				aria-label="Link to section"
				class="flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
			>
				<LinkIcon />
			</Button>
		</span>
	{/if}
	{@render children?.()}
	{#if id}
		<span
			data-slot="heading-highlight"
			aria-hidden="true"
			class="bg-primary/25 pointer-events-none absolute -inset-y-1 -left-2 -z-1 w-0 rounded-md transition-[width] duration-500 ease-out group-data-[toc-fragment-target=true]:w-[calc(100%+1rem)] group-[:target:not([data-toc-fragment-target])]:w-[calc(100%+1rem)] motion-reduce:transition-none"
		></span>
	{/if}
</svelte:element>
