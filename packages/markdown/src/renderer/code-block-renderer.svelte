<script lang="ts">
	import type { Element } from 'hast';

	import Pre from '../components/code/pre.svelte';
	import { elementAttributes } from '../safety.js';
	import { codeLines, codeText } from './code-lines.js';
	import type { MarkdownComponentProps } from './types.js';

	let { node }: MarkdownComponentProps = $props();
	let code = $derived(
		node.children.find(
			(child): child is Element => child.type === 'element' && child.tagName === 'code'
		)
	);
	let source = $derived((code ?? node).children.map(codeText).join(''));
	let classes = $derived(code?.properties.className);
	let language = $derived(
		(classes ?? [])
			.find((name) => typeof name === 'string' && name.startsWith('language-'))
			?.toString()
			.slice(9)
	);
</script>

<Pre
	{...elementAttributes(node)}
	{language}
	{source}
	lines={codeLines(code)}
	highlight={typeof node.properties.dataCodeHighlight === 'string'
		? node.properties.dataCodeHighlight
		: undefined}
	diffAdd={typeof node.properties.dataCodeDiffAdd === 'string'
		? node.properties.dataCodeDiffAdd
		: undefined}
	diffRemove={typeof node.properties.dataCodeDiffRemove === 'string'
		? node.properties.dataCodeDiffRemove
		: undefined}
	title={typeof node.properties.dataCodeTitle === 'string'
		? node.properties.dataCodeTitle
		: undefined}
	caption={typeof node.properties.dataCodeCaption === 'string'
		? node.properties.dataCodeCaption
		: undefined}
	lineNumbers={typeof node.properties.dataCodeStartLine === 'number'}
	startLine={typeof node.properties.dataCodeStartLine === 'number'
		? node.properties.dataCodeStartLine
		: 1}
/>
