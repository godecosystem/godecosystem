<script lang="ts">
	import { cn } from '@repo/ui';
	import * as CodeBlock from '@repo/ui/code-block';
	import type { HTMLAttributes } from 'svelte/elements';

	import { parseCodeRanges } from '../../code-ranges.js';
	let {
		children,
		language,
		source,
		title,
		caption,
		lineNumbers = false,
		startLine = 1,
		lines: highlightedLines,
		highlight,
		diffAdd,
		diffRemove,
		class: className,
		...restProps
	}: HTMLAttributes<HTMLPreElement> & {
		language?: string;
		source?: string;
		title?: string;
		caption?: string;
		lineNumbers?: boolean;
		startLine?: number;
		lines?: (string | CodeBlock.CodeBlockLineToken[])[];
		highlight?: string;
		diffAdd?: string;
		diffRemove?: string;
	} = $props();
	let wrapped = $state(false);
	const titleId = $props.id();
	const lines = $derived(
		highlightedLines ?? (source?.replace(/\r?\n$/, '') ?? '').split(/\r?\n/)
	);
	const lineVariants = $derived([
		{ variant: 'highlighted', ranges: parseCodeRanges(highlight) ?? [] },
		{ variant: 'added', ranges: parseCodeRanges(diffAdd) ?? [] },
		{ variant: 'removed', ranges: parseCodeRanges(diffRemove) ?? [] }
	] as const);
</script>

{#snippet actions()}
	<CodeBlock.WrapButton bind:pressed={wrapped} />
	{#if source !== undefined}
		<CodeBlock.CopyButton content={source} />
	{/if}
{/snippet}

<CodeBlock.Root variant="default" class="markdown-code-block" data-language={language}>
	{#if title !== undefined}
		<CodeBlock.Header>
			<CodeBlock.Title id={titleId}>{title}</CodeBlock.Title>
			<CodeBlock.Actions>
				{@render actions()}
			</CodeBlock.Actions>
		</CodeBlock.Header>
	{/if}
	<CodeBlock.Content
		{...restProps}
		class={cn('max-h-96', className)}
		data-language={language}
		{lineNumbers}
		{startLine}
		wrap={wrapped}
		aria-labelledby={restProps['aria-labelledby'] ??
			(title !== undefined && !restProps['aria-label'] ? titleId : undefined)}
		aria-label={restProps['aria-label'] ?? (language ? `${language} code block` : 'Code block')}
	>
		{#if source !== undefined}
			{#each lines as line, index (index)}
				<CodeBlock.Line
					code={line}
					hoverable
					variant={lineVariants.find(({ ranges }) =>
						ranges.some(({ start, end }) => index + 1 >= start && index + 1 <= end)
					)?.variant ?? 'default'}
				/>
			{/each}
		{:else}
			{@render children?.()}
		{/if}
	</CodeBlock.Content>
	{#if title === undefined}
		<CodeBlock.Actions>
			{#if language}
				<span class="text-sm">.{language}</span>
			{/if}
			{@render actions()}
		</CodeBlock.Actions>
	{/if}
	{#if caption !== undefined}
		<CodeBlock.Caption>{caption}</CodeBlock.Caption>
	{/if}
</CodeBlock.Root>

<style>
	:global(.markdown-code-block .markdown-code-token) {
		color: var(--code-light);
	}

	:global(.dark .markdown-code-block .markdown-code-token) {
		color: var(--code-dark);
	}
</style>
