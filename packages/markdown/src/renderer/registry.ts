import * as Alert from '@repo/ui/alert';
import * as Table from '@repo/ui/table';
import type { Component } from 'svelte';

import { isAlertType } from '../alerts.js';
import {
	A,
	Blockquote,
	Checkbox,
	Del,
	Em,
	H1,
	H2,
	H3,
	H4,
	H5,
	H6,
	Hr,
	Img,
	InlineCode,
	Li,
	Ol,
	P,
	Strong,
	Ul
} from '../components/index.js';
import AlertRenderer from './alert-renderer.svelte';
import CodeBlockRenderer from './code-block-renderer.svelte';
import CodeGroupRenderer from './code-group-renderer.svelte';
import ExampleRenderer from './example-renderer.svelte';
import StepRenderer from './step-renderer.svelte';
import StepsRenderer from './steps-renderer.svelte';
import { defineNodeResolver } from './types.js';
import type { ElementComponentProps, NodeContext, RendererDecision, RendererMap } from './types.js';
const heading = (component: Component<ElementComponentProps>) =>
	defineNodeResolver(({ headingOptions }) => ({
		kind: 'component',
		component,
		props: headingOptions
	}));

export const defaultRenderers: RendererMap = Object.freeze({
	h1: heading(H1),
	h2: heading(H2),
	h3: heading(H3),
	h4: heading(H4),
	h5: heading(H5),
	h6: heading(H6),
	p: defineNodeResolver(({ parentNode }) =>
		parentNode?.tagName === 'blockquote' && isAlertType(parentNode.properties.dataAlertType)
			? { kind: 'component', component: Alert.Description }
			: { kind: 'component', component: P }
	),
	strong: Strong,
	em: Em,
	del: Del,
	a: A,
	ol: defineNodeResolver(({ node }) =>
		node.properties.dataSteps === true
			? { kind: 'node-component', component: StepsRenderer }
			: { kind: 'component', component: Ol }
	),
	ul: Ul,
	li: defineNodeResolver(({ node }) =>
		typeof node.properties.dataStepTitle === 'string'
			? { kind: 'node-component', component: StepRenderer }
			: { kind: 'component', component: Li }
	),
	input: Checkbox,
	table: Table.Root,
	thead: Table.Header,
	tbody: Table.Body,
	tr: Table.Row,
	th: Table.Head,
	td: Table.Cell,
	hr: Hr,
	img: Img,
	div: defineNodeResolver(({ node }) =>
		node.properties.dataExample !== undefined
			? { kind: 'node-component', component: ExampleRenderer }
			: node.properties.dataCodeGroup === true
				? { kind: 'node-component', component: CodeGroupRenderer }
				: { kind: 'native' }
	),
	blockquote: defineNodeResolver(({ node }) =>
		node.properties.dataAlertType
			? { kind: 'node-component', component: AlertRenderer }
			: { kind: 'component', component: Blockquote }
	),
	code: defineNodeResolver(({ parentElement }) =>
		parentElement === 'pre' ? { kind: 'native' } : { kind: 'component', component: InlineCode }
	),
	pre: defineNodeResolver(() => ({ kind: 'node-component', component: CodeBlockRenderer }))
});

export function resolveRenderer(renderers: RendererMap, context: NodeContext): RendererDecision {
	const entry = Object.hasOwn(renderers, context.node.tagName)
		? renderers[context.node.tagName]
		: undefined;
	if (entry === undefined) return { kind: 'native' };
	if (typeof entry === 'function') return { kind: 'component', component: entry };
	const result = entry.resolve(context);
	if (
		result.kind !== 'native' &&
		result.kind !== 'omit' &&
		result.kind !== 'component' &&
		result.kind !== 'node-component'
	)
		throw new TypeError('Invalid Markdown renderer decision');
	if (
		(result.kind === 'component' || result.kind === 'node-component') &&
		typeof result.component !== 'function'
	)
		throw new TypeError('Invalid Markdown component');
	return result;
}
