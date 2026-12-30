<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import Button from '../button';
	import Highlighter from '../highlighter';
	import type { ItemInputData } from './search-dialog-context.svelte';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'title' | 'children' | 'class'> &
		Pick<ItemInputData, 'href' | 'icon' | 'title'> & {
			children?: Snippet;
			query?: string;
			isActive?: boolean;
			class?: HTMLAttributes<HTMLAnchorElement>['class'];
		};

	let {
		href,
		icon: Icon,
		title,
		children,
		query = '',
		isActive = false,
		class: className,
		...restProps
	}: Props = $props();
</script>

{#snippet HeaderSnippet()}
	{#if Icon || isActive}
		<div class="flex items-center gap-2">
			{#if isActive}
				<div class="bg-primary size-1.5 shrink-0 rounded-full"></div>
			{/if}
			{#if Icon}
				{#if typeof Icon === 'string'}
					<span class="size-4 shrink-0">{Icon}</span>
				{:else}
					<Icon class="size-4 shrink-0" />
				{/if}
			{/if}
			{@render TitleSnippet()}
		</div>
	{:else}
		{@render TitleSnippet()}
	{/if}
{/snippet}

{#snippet TitleSnippet()}
	<h3 class="font-medium">
		<Highlighter text={title} {query} />
	</h3>
{/snippet}

<Button
	{...restProps}
	{href}
	variant="outline"
	class={cn('bg-card hover:bg-muted hover:border-border-active h-auto px-3 py-2', className)}
	data-search-dialog-link
>
	{#if children}
		<div class="flex flex-col gap-2">
			{@render HeaderSnippet()}
			{@render children?.()}
		</div>
	{:else}
		{@render HeaderSnippet()}
	{/if}
	<ChevronRight class="ml-auto size-4 shrink-0" />
</Button>
