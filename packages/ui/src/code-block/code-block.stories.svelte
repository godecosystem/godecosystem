<script module lang="ts">
	import FileIcon from '@lucide/svelte/icons/file';
	import { getHighlightedLines } from '@repo/utils/code';
	import { defineMeta, type StoryContext } from '@storybook/svelte-vite';
	import type { ComponentProps, Snippet } from 'svelte';

	import * as CodeBlock from './';
	import { Root } from './';

	const variantOptions = Object.keys(
		CodeBlock.codeBlockVariants.variants.variant
	) as NonNullable<CodeBlock.CodeBlockVariant>[];

	const source = "let test = 'hello world';\n\nconsole.log(test);\n";
	const data = {
		lang: 'typescript',
		lines: await getHighlightedLines(source, 'typescript')
	} satisfies { lang: string; lines: CodeBlock.CodeBlockLineToken[][] };
	const plainData = { lines: source.split('\n') };
	const longSource =
		"const message = 'This deliberately long example demonstrates how a single logical line of highlighted code either scrolls horizontally or wraps to fit the available width while keeping its line number aligned with the first visual row.';";
	const longData = {
		lang: 'typescript',
		lines: await getHighlightedLines(longSource, 'typescript')
	} satisfies { lang: string; lines: CodeBlock.CodeBlockLineToken[][] };

	type CodeBlockStoryArgs = ComponentProps<typeof Root> & {
		lineNumbers?: boolean;
		startLine?: number;
	};

	const { Story } = defineMeta<
		Snippet<[CodeBlockStoryArgs, StoryContext<CodeBlockStoryArgs>]>,
		typeof Root
	>({
		title: 'UI/Code Block',
		component: Root,
		tags: ['autodocs'],
		args: {
			class: 'w-full max-w-xl',
			variant: 'default',
			lineNumbers: false,
			startLine: 1
		},
		argTypes: {
			variant: { control: 'select', options: variantOptions },
			lineNumbers: { control: 'boolean' },
			startLine: { control: { type: 'number', min: 1, step: 1 } }
		}
	});

	let wrapped = $state(false);
</script>

<Story name="Plain Text">
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>
				<CodeBlock.Title id="plain-code-title">
					<FileIcon />
					example.ts
				</CodeBlock.Title>
				<CodeBlock.Actions>
					<CodeBlock.WrapButton bind:pressed={wrapped} />
					<CodeBlock.CopyButton
						content={`${source}\n${longSource}`}
						size="icon-sm"
						aria-label="Copy example code"
					/>
				</CodeBlock.Actions>
			</CodeBlock.Header>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				aria-labelledby="plain-code-title"
				data-language={data.lang}
				wrap={wrapped}
			>
				{#each plainData.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
				{#each longData.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption>Declares a greeting and logs it.</CodeBlock.Caption>
		</Root>
	{/snippet}
</Story>

<Story name="Actions Without Header">
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				wrap={wrapped}
				aria-label="TypeScript code without a title"
				class="max-h-32"
			>
				{#each [...data.lines, ...data.lines, ...data.lines] as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Actions>
				<CodeBlock.WrapButton bind:pressed={wrapped} />
				<CodeBlock.CopyButton content={[source, source, source].join('\n')} />
			</CodeBlock.Actions>
			<CodeBlock.Caption>
				Figure actions stay clear of the content's vertical scrollbar.
			</CodeBlock.Caption>
		</Root>
	{/snippet}
</Story>

<Story name="Highlighted Tokens">
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>example.ts</CodeBlock.Header>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				data-language={data.lang}
				aria-label="Highlighted TypeScript example"
			>
				{#each data.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption>
				Shiki tokens from @repo/utils/code, including blank lines.
			</CodeBlock.Caption>
		</Root>
	{/snippet}
</Story>

<Story name="Line Numbers" args={{ lineNumbers: true, startLine: 1 }}>
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>example.ts</CodeBlock.Header>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				data-language={data.lang}
				aria-label="Numbered TypeScript example"
			>
				{#each data.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption>Blank lines keep their line numbers.</CodeBlock.Caption>
		</Root>
	{/snippet}
</Story>

<Story name="Custom Start Line" args={{ lineNumbers: true, startLine: 42 }}>
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>example.ts (excerpt)</CodeBlock.Header>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				data-language={data.lang}
				aria-label="TypeScript excerpt starting at line 42"
			>
				{#each data.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption>startLine sets the first displayed line number.</CodeBlock.Caption>
		</Root>
	{/snippet}
</Story>

<Story name="Hoverable Lines" args={{ lineNumbers: true }}>
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>changes.ts</CodeBlock.Header>
			<CodeBlock.Content {lineNumbers} {startLine} aria-label="Hoverable code line variants">
				<CodeBlock.Line hoverable code="// Unchanged context" />
				<CodeBlock.Line hoverable variant="removed" code="const greeting = 'Hello';" />
				<CodeBlock.Line hoverable variant="added" code="const greeting = 'Hello world';" />
				<CodeBlock.Line hoverable variant="highlighted" code="console.log(greeting);" />
			</CodeBlock.Content>
			<CodeBlock.Caption
				>Hover each line to preview its variant-specific background.</CodeBlock.Caption
			>
		</Root>
	{/snippet}
</Story>

<Story name="Horizontal Scrolling" args={{ lineNumbers: true }}>
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Header>long-line.ts</CodeBlock.Header>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				data-language={longData.lang}
				aria-label="Long TypeScript example"
			>
				{#each longData.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption>Focus the code region to scroll with the keyboard.</CodeBlock.Caption
			>
		</Root>
	{/snippet}
</Story>

<Story name="Wrapped Code">
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Content
				{lineNumbers}
				{startLine}
				wrap
				data-language={longData.lang}
				aria-label="Wrapped TypeScript example"
			>
				{#each longData.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
		</Root>
	{/snippet}
</Story>

<Story name="Wrapped With Line Numbers" args={{ lineNumbers: true, startLine: 42 }}>
	{#snippet template({ lineNumbers, startLine, ...rootArgs })}
		<Root {...rootArgs}>
			<CodeBlock.Content
				wrap
				{lineNumbers}
				{startLine}
				data-language={longData.lang}
				aria-label="Wrapped TypeScript excerpt starting at line 42"
			>
				{#each longData.lines as line, index (index)}
					<CodeBlock.Line code={line} />
				{/each}
			</CodeBlock.Content>
			<CodeBlock.Caption
				>Wrapping does not add numbers for visual continuation rows.</CodeBlock.Caption
			>
		</Root>
	{/snippet}
</Story>
