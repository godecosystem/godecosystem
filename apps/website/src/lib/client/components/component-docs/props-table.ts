import { defineNodeResolver, type MarkdownComponentProps } from '@repo/markdown/renderer';
import * as Table from '@repo/ui/table';

import PropsTableRenderer from './props-table-renderer.svelte';

type Element = MarkdownComponentProps['node'];
type RootContent = Element['children'][number];

function elements(node: Element, tag: string): Element[] {
	return node.children.filter(
		(child): child is Element => child.type === 'element' && child.tagName === tag
	);
}

export function textContent(node: RootContent): string {
	if (node.type === 'text') return node.value;
	return 'children' in node ? node.children.map(textContent).join('') : '';
}

export function isPropsTable(node: Element): boolean {
	const head = elements(node, 'thead')[0];
	const row = head && elements(head, 'tr')[0];
	const headings = row && elements(row, 'th').map((cell) => textContent(cell).trim());
	return headings?.join('|') === 'Property|Type|Description|Default';
}

export function propsTableRows(node: Element): [Element, Element, Element, Element][] {
	const body = elements(node, 'tbody')[0];
	if (!body) throw new TypeError('Props table is missing its body');
	return elements(body, 'tr').map((row) => {
		const cells = elements(row, 'td');
		if (cells.length !== 4) throw new TypeError('Props table rows must have four cells');
		const [property, type, description, defaultValue] = cells;
		if (
			!property ||
			!type ||
			!description ||
			!defaultValue ||
			cells.some((cell) => !textContent(cell).trim())
		)
			throw new TypeError('Props table cells must not be empty');
		return [property, type, description, defaultValue];
	});
}

export const propsTableRenderer = {
	table: defineNodeResolver(({ node }) =>
		isPropsTable(node)
			? { kind: 'node-component', component: PropsTableRenderer }
			: { kind: 'component', component: Table.Root }
	)
};
