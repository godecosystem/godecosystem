<script lang="ts">
	import * as CodeBlock from '@repo/ui/code-block';

	import { exportUrl } from './godot-export.js';

	type Props = {
		script: string;
	};

	let { script }: Props = $props();

	const titleId = $props.id();
	const file = $derived(script.split('/').pop());
	let wrapped = $state(false);

	async function load(path: string) {
		const response = await fetch(exportUrl(path.replace('res://', 'sources/')));
		if (!response.ok) throw new Error('Script unavailable');
		const source = (await response.text()).replaceAll('\r\n', '\n').replace(/\n$/, '');
		// Loaded on demand to keep Shiki out of the page bundle.
		const { getHighlightedLines } = await import('@repo/utils/code');
		return { source, lines: await getHighlightedLines(source, 'gdscript') };
	}

	const code = $derived(load(script));
</script>

{#await code}
	<p role="status" class="text-muted-foreground m-auto p-6 text-sm">Loading script…</p>
{:then { source, lines }}
	<CodeBlock.Root
		class="flex min-h-0 grow flex-col rounded-none border-0"
		data-language="gdscript"
	>
		<CodeBlock.Header>
			<CodeBlock.Title id={titleId}>{file}</CodeBlock.Title>
			<CodeBlock.Actions>
				<CodeBlock.WrapButton bind:pressed={wrapped} />
				<CodeBlock.CopyButton content={source} />
			</CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content
			class="min-h-0 grow [tab-size:4]"
			lineNumbers
			wrap={wrapped}
			aria-labelledby={titleId}
		>
			{#each lines as line, index (index)}
				<CodeBlock.Line code={line} />
			{/each}
		</CodeBlock.Content>
	</CodeBlock.Root>
{:catch}
	<p role="alert" class="text-muted-foreground m-auto p-6 text-sm">Script unavailable</p>
{/await}
