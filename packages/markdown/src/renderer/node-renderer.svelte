<script lang="ts">
	import * as Table from '@repo/ui/table';
	import type { Element, RootContent } from 'hast';
	import type { Component } from 'svelte';

	import { type MarkdownComponents, readComponentReference } from '../component-registry.js';
	import { elementAttributes, voidElements } from '../safety.js';
	import NodeRenderer from './node-renderer.svelte';
	import { resolveRenderer } from './registry.js';
	import type { ElementComponentProps, HeadingOptions, RendererMap } from './types.js';

	let {
		node,
		renderers,
		parentElement,
		parentNode,
		headingOptions,
		components
	}: {
		node: RootContent;
		renderers: RendererMap;
		parentElement?: string;
		parentNode?: Element;
		headingOptions?: HeadingOptions;
		components?: MarkdownComponents;
	} = $props();

	function componentFor(value: unknown) {
		const result = readComponentReference(value, components);
		if (!result) throw new TypeError('Invalid or unregistered Markdown component');
		return result;
	}
</script>

{#if node.type === 'text'}
	{node.value}
{:else if node.type === 'element'}
	{#snippet children()}
		{#each node.children as child, index (index)}
			<NodeRenderer
				node={child}
				parentElement={node.tagName}
				parentNode={node}
				{renderers}
				{headingOptions}
				{components}
			/>
		{/each}
	{/snippet}
	{#if node.properties.dataMarkdownComponent !== undefined}
		{@const registered = componentFor(node.properties.dataMarkdownComponent)}
		{@const RegisteredComponent = registered.definition
			.component as Component<ElementComponentProps>}
		<RegisteredComponent {...registered.reference.props} {children} />
	{:else}
		{@const decision = resolveRenderer(renderers, {
			node,
			parentElement,
			parentNode,
			headingOptions
		})}
		{#if decision.kind === 'node-component'}
			{@const Component = decision.component}
			<Component {node} {parentElement} {children} {headingOptions} {renderers} />
		{:else if decision.kind === 'component'}
			{@const Component = decision.component}
			{#if node.tagName === 'table'}
				<Table.Wrapper tabindex={0} role="region" aria-label="Table">
					<Component {...elementAttributes(node)} {...decision.props} {children} />
				</Table.Wrapper>
			{:else}
				<Component
					{...elementAttributes(node)}
					{...decision.props}
					children={voidElements.has(node.tagName) ? undefined : children}
				/>
			{/if}
		{:else if decision.kind === 'native'}
			{#if voidElements.has(node.tagName)}
				<svelte:element this={node.tagName} {...elementAttributes(node)} />
			{:else}
				<svelte:element this={node.tagName} {...elementAttributes(node)}>
					{@render children()}
				</svelte:element>
			{/if}
		{/if}
	{/if}
{/if}
