import type { MarkdownComponentProps } from '@repo/markdown/renderer';
import { describe, expect, it } from 'vitest';

import { isPropsTable, propsTableRenderer, propsTableRows, textContent } from './props-table.js';

type Element = MarkdownComponentProps['node'];

function element(tagName: string, children: Element['children'] = []): Element {
	return { type: 'element', tagName, properties: {}, children };
}

function cell(tagName: string, value: string): Element {
	return element(tagName, [{ type: 'text', value }]);
}

function table(headings: string[], rows: Element[][]): Element {
	return element('table', [
		element('thead', [
			element(
				'tr',
				headings.map((heading) => cell('th', heading))
			)
		]),
		element(
			'tbody',
			rows.map((cells) => element('tr', cells))
		)
	]);
}

describe('component props table rendering', () => {
	it('recognizes the four-column reference and preserves inline content', () => {
		const inlineCode = element('code', [{ type: 'text', value: 'string' }]);
		const type = element('td', [inlineCode]);
		const node = table(
			['Property', 'Type', 'Description', 'Default'],
			[[cell('td', 'value'), type, cell('td', 'Value to show'), cell('td', '—')]]
		);

		expect(isPropsTable(node)).toBe(true);
		expect(propsTableRenderer.table.resolve({ node }).kind).toBe('node-component');
		expect(propsTableRows(node)[0]?.[1]).toBe(type);
		expect(textContent(type)).toBe('string');
	});

	it('uses the ordinary table renderer for other headings', () => {
		const node = table(['Part', 'Description'], []);
		expect(isPropsTable(node)).toBe(false);
		expect(propsTableRenderer.table.resolve({ node }).kind).toBe('component');
	});

	it('rejects malformed or empty cells', () => {
		const headings = ['Property', 'Type', 'Description', 'Default'];
		expect(() => propsTableRows(table(headings, [[cell('td', 'name')]]))).toThrow('four cells');
		expect(() =>
			propsTableRows(
				table(headings, [
					[cell('td', 'name'), cell('td', ''), cell('td', 'Description'), cell('td', '—')]
				])
			)
		).toThrow('must not be empty');
		expect(() => propsTableRows(element('table'))).toThrow('missing its body');
	});
});
