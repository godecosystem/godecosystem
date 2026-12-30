<script module lang="ts">
	import { getHighlightedLines } from '@repo/utils/code';
	import { defineMeta, type StoryContext } from '@storybook/svelte-vite';
	import type { ComponentProps, Snippet } from 'svelte';

	import * as CodeBlock from '../code-block';
	import * as CodeGroup from './';

	const examples = [
		{
			value: 'npm',
			label: 'npm',
			language: 'bash',
			source: 'npm install zod'
		},
		{
			value: 'pnpm',
			label: 'pnpm',
			language: 'bash',
			source: 'pnpm add zod'
		},
		{
			value: 'yarn',
			label: 'yarn',
			language: 'bash',
			source: 'yarn add zod'
		},
		{
			value: 'bun',
			label: 'bun',
			language: 'bash',
			source: 'bun add zod'
		}
	] as const;
	const highlightedExamples = await Promise.all(
		examples.map(async (example) => ({
			...example,
			lines: await getHighlightedLines(example.source, example.language)
		}))
	);
	const usageExamples = [
		{
			value: 'npm',
			label: 'npm',
			language: 'bash',
			source: 'npm run dev'
		},
		{
			value: 'pnpm',
			label: 'pnpm',
			language: 'bash',
			source: 'pnpm dev'
		},
		{
			value: 'yarn',
			label: 'yarn',
			language: 'bash',
			source: 'yarn dev'
		},
		{
			value: 'bun',
			label: 'bun',
			language: 'bash',
			source: 'bun run dev'
		}
	] as const;
	const highlightedUsageExamples = await Promise.all(
		usageExamples.map(async (example) => ({
			...example,
			lines: await getHighlightedLines(example.source, example.language)
		}))
	);
	const sharedGroups = [
		{ title: 'Install a package', examples: highlightedExamples },
		{ title: 'Start the development server', examples: highlightedUsageExamples }
	];

	type StoryArgs = ComponentProps<typeof CodeGroup.Root> & {
		showIndicator?: ComponentProps<typeof CodeGroup.List>['showIndicator'];
	};

	const { Story } = defineMeta<
		Snippet<[StoryArgs, StoryContext<StoryArgs>]>,
		typeof CodeGroup.Root
	>({
		title: 'UI/Code Group',
		component: CodeGroup.Root,
		tags: ['autodocs'],
		args: { showIndicator: false },
		argTypes: { showIndicator: { control: 'boolean', description: 'Passed to CodeGroup.List' } }
	});
</script>

<script lang="ts">
	import { createSharedValueContext } from '../shared-value-context.svelte';

	createSharedValueContext({
		id: 'code-group-story-shared-value',
		initialValue: 'npm'
	});
</script>

<Story name="Code blocks" args={{ value: 'npm', showIndicator: true }}>
	{#snippet template({ showIndicator, ...rootArgs })}
		<CodeGroup.Root {...rootArgs}>
			<CodeGroup.List aria-label="Package managers" {showIndicator}>
				{#each highlightedExamples as example (example.value)}
					<CodeGroup.Trigger value={example.value}>{example.label}</CodeGroup.Trigger>
				{/each}
			</CodeGroup.List>
			{#each highlightedExamples as example (example.value)}
				<CodeGroup.Content value={example.value}>
					<CodeBlock.Root data-language={example.language}>
						<CodeBlock.Header>{example.label}</CodeBlock.Header>
						<CodeBlock.Content aria-label={`${example.label} example`}>
							{#each example.lines as line, index (index)}
								<CodeBlock.Line code={line} />
							{/each}
						</CodeBlock.Content>
					</CodeBlock.Root>
				</CodeGroup.Content>
			{/each}
		</CodeGroup.Root>
	{/snippet}
</Story>

<Story name="Custom indicator" args={{ value: 'npm', showIndicator: true }}>
	{#snippet template({ showIndicator, ...rootArgs })}
		<CodeGroup.Root {...rootArgs}>
			<CodeGroup.List aria-label="Package managers">
				{#if showIndicator}
					<CodeGroup.Indicator class="border-primary bg-primary/10" />
				{/if}
				{#each highlightedExamples as example (example.value)}
					<CodeGroup.Trigger value={example.value}>{example.label}</CodeGroup.Trigger>
				{/each}
			</CodeGroup.List>
			{#each highlightedExamples as example (example.value)}
				<CodeGroup.Content value={example.value}>
					<CodeBlock.Root data-language={example.language}>
						<CodeBlock.Content aria-label={`${example.label} example`}>
							{#each example.lines as line, index (index)}
								<CodeBlock.Line code={line} />
							{/each}
						</CodeBlock.Content>
					</CodeBlock.Root>
				</CodeGroup.Content>
			{/each}
		</CodeGroup.Root>
	{/snippet}
</Story>

<Story name="Shared value sync">
	{#snippet template({ showIndicator, ...rootArgs })}
		<p class="text-muted-foreground text-sm">
			Select a package manager in either group; both groups share a context and stay in sync.
		</p>
		<div class="grid gap-4">
			{#each sharedGroups as group (group.title)}
				<section>
					<h3 class="mb-2 text-sm font-medium">{group.title}</h3>
					<CodeGroup.Root {...rootArgs} contextId="code-group-story-shared-value">
						<CodeGroup.List
							aria-label={`${group.title} package managers`}
							{showIndicator}
						>
							{#each group.examples as example (example.value)}
								<CodeGroup.Trigger value={example.value}
									>{example.label}</CodeGroup.Trigger
								>
							{/each}
						</CodeGroup.List>
						{#each group.examples as example (example.value)}
							<CodeGroup.Content value={example.value}>
								<CodeBlock.Root data-language={example.language}>
									<CodeBlock.Header>{example.label}</CodeBlock.Header>
									<CodeBlock.Content
										aria-label={`${group.title} ${example.label} example`}
									>
										{#each example.lines as line, index (index)}
											<CodeBlock.Line code={line} />
										{/each}
									</CodeBlock.Content>
								</CodeBlock.Root>
							</CodeGroup.Content>
						{/each}
					</CodeGroup.Root>
				</section>
			{/each}
		</div>
	{/snippet}
</Story>
