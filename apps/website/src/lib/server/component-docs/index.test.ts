import { Blob } from 'node:buffer';

import { beforeAll, describe, expect, it, vi } from 'vitest';

import uiPackage from '../../../../../../packages/ui/package.json';
import buttonSource from '../../../../../../packages/ui/src/button/examples/example.svelte?raw';
import {
	isPropsTable,
	propsTableRows,
	textContent
} from '../../client/components/component-docs/props-table.js';
import { componentDocs, loadComponentDoc } from './index.js';

beforeAll(() => vi.stubGlobal('Blob', Blob));

describe('component documentation', () => {
	it('has a processable document and example for every public component', async () => {
		const slugs = Object.keys(uiPackage.exports)
			.filter((key) => key !== '.' && key !== './shared-value-context.svelte')
			.map((key) => key.slice(2))
			.sort();
		expect(componentDocs.map(({ slug }) => slug).sort()).toEqual(slugs);
	});

	it.each(componentDocs)('processes the $slug document and example', async ({ slug }) => {
		const doc = await loadComponentDoc(slug);
		expect(doc.title.trim()).not.toBe('');
		expect(doc.description.trim()).not.toBe('');
		expect(componentDocs.find((entry) => entry.slug === slug)?.title).toBe(doc.title);
		expect(doc.document.type).toBe('root');
		const tables = doc.document.children.flatMap((node) =>
			node.type === 'element' && isPropsTable(node) ? [node] : []
		);
		expect(tables.length).toBeGreaterThan(0);
		for (const table of tables) {
			const rows = propsTableRows(table);
			expect(rows.length).toBeGreaterThan(0);
			for (const row of rows) {
				expect(row.every((cell) => textContent(cell).trim())).toBe(true);
			}
		}
		expect(doc.exampleDocument.type).toBe('root');
	});

	it('renders the exact source of the button preview', async () => {
		const text = (node: unknown): string => {
			if (!node || typeof node !== 'object') return '';
			if (
				'type' in node &&
				node.type === 'text' &&
				'value' in node &&
				typeof node.value === 'string'
			)
				return node.value;
			if ('children' in node && Array.isArray(node.children))
				return node.children.map(text).join('');
			return '';
		};
		const doc = await loadComponentDoc('button');
		expect(text(doc.exampleDocument)).toBe(buttonSource);
		expect(JSON.stringify(doc.exampleDocument)).toContain('dataCodeLight');
		expect(JSON.stringify(doc.exampleDocument)).not.toContain('dataCodeTitle');
	});

	it('uses consistent component titles', () => {
		expect(componentDocs.find(({ slug }) => slug === 'color-picker')?.title).toBe(
			'Color Picker'
		);
		expect(componentDocs.find(({ slug }) => slug === 'toggle-group')?.title).toBe(
			'Toggle Group'
		);
	});

	it('returns 404 for an unknown component', async () => {
		await expect(loadComponentDoc('../button')).rejects.toMatchObject({ status: 404 });
	});
});
