import type { Element } from 'hast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx-jsx';
import type { Handler } from 'mdast-util-to-hast';

import { parseCodeMeta } from './code-meta.js';

export const nativeTags: ReadonlySet<string> = new Set(['sub', 'sup', 'ins', 'u']);

const exampleParts: Readonly<Record<string, 'root' | 'preview' | 'controls' | 'source'>> = {
	'Example.Root': 'root',
	'Example.Preview': 'preview',
	'Example.Controls': 'controls',
	'Example.Source': 'source'
};

function examplePart(
	name: string | null
): (typeof exampleParts)[keyof typeof exampleParts] | undefined {
	if (!name || !Object.hasOwn(exampleParts, name)) return undefined;
	return exampleParts[name];
}

export function isAllowedMdxElement(node: MdxJsxFlowElement | MdxJsxTextElement): boolean {
	if (node.type === 'mdxJsxFlowElement' && examplePart(node.name)) {
		return node.attributes.length === 0;
	}
	if (node.type === 'mdxJsxFlowElement' && node.name === 'Steps') {
		if (node.attributes.length > 1 || node.children.length === 0) return false;
		const attribute = node.attributes[0];
		if (
			attribute &&
			(attribute.type !== 'mdxJsxAttribute' ||
				attribute.name !== 'start' ||
				typeof attribute.value !== 'string' ||
				!/^-?\d+$/.test(attribute.value) ||
				!Number.isSafeInteger(Number(attribute.value)))
		)
			return false;
		return node.children.every(
			(child) => child.type === 'mdxJsxFlowElement' && child.name === 'Step'
		);
	}
	if (node.type === 'mdxJsxFlowElement' && node.name === 'Step') {
		const attribute = node.attributes[0];
		return (
			node.attributes.length === 1 &&
			attribute.type === 'mdxJsxAttribute' &&
			attribute.name === 'title' &&
			typeof attribute.value === 'string' &&
			attribute.value.trim().length > 0
		);
	}
	if (node.type === 'mdxJsxFlowElement' && node.name === 'CodeGroup') {
		const attributes = new Map<string, string>();
		for (const attribute of node.attributes) {
			if (
				attribute.type !== 'mdxJsxAttribute' ||
				!['value', 'contextId'].includes(attribute.name) ||
				typeof attribute.value !== 'string' ||
				!attribute.value.trim() ||
				attributes.has(attribute.name)
			)
				return false;
			attributes.set(attribute.name, attribute.value);
		}
		const titles = new Set<string>();
		for (const child of node.children) {
			if (child.type !== 'code') return false;
			const title = parseCodeMeta(child).dataCodeTitle;
			if (!title?.trim() || titles.has(title)) return false;
			titles.add(title);
		}
		const value = attributes.get('value');
		return titles.size > 0 && (value === undefined || titles.has(value));
	}
	if (node.name && nativeTags.has(node.name)) return node.attributes.length === 0;
	return (
		/^[hH][1-6]$/.test(node.name ?? '') &&
		(node.attributes.length === 0 ||
			(node.attributes.length === 1 &&
				node.attributes[0].type === 'mdxJsxAttribute' &&
				node.attributes[0].name === 'ignoreId' &&
				node.attributes[0].value === null))
	);
}

export const nativeMdxElement: Handler = (state, node) => {
	if (
		(node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') ||
		!node.name ||
		!isAllowedMdxElement(node)
	) {
		throw new TypeError('Expected a validated native MDX element');
	}
	if (node.type === 'mdxJsxFlowElement' && (node.name === 'Steps' || node.name === 'Step')) {
		const attribute = node.attributes[0];
		const value =
			attribute?.type === 'mdxJsxAttribute' && typeof attribute.value === 'string'
				? attribute.value
				: undefined;
		const result: Element = {
			type: 'element',
			tagName: node.name === 'Steps' ? 'ol' : 'li',
			properties:
				node.name === 'Steps'
					? { dataSteps: true, ...(value === undefined ? {} : { start: Number(value) }) }
					: { dataStepTitle: value },
			children: state.all(node)
		};
		state.patch(node, result);
		return result;
	}
	if (node.type === 'mdxJsxFlowElement') {
		const part = examplePart(node.name);
		if (part) {
			const result: Element = {
				type: 'element',
				tagName: 'div',
				properties: { dataExample: part },
				children: state.all(node)
			};
			state.patch(node, result);
			return result;
		}
	}
	if (node.type === 'mdxJsxFlowElement' && node.name === 'CodeGroup') {
		const properties: Element['properties'] = { dataCodeGroup: true };
		for (const attribute of node.attributes) {
			if (attribute.type === 'mdxJsxAttribute' && typeof attribute.value === 'string') {
				if (attribute.name === 'value') properties.dataCodeGroupValue = attribute.value;
				if (attribute.name === 'contextId')
					properties.dataCodeGroupContext = attribute.value;
			}
		}
		const result: Element = {
			type: 'element',
			tagName: 'div',
			properties,
			children: state.all(node)
		};
		state.patch(node, result);
		return result;
	}
	const result: Element = {
		type: 'element',
		tagName: node.name.toLowerCase(),
		properties: node.attributes.length ? { dataIgnoreId: true } : {},
		children: state.all(node)
	};
	state.patch(node, result);
	return result;
};
