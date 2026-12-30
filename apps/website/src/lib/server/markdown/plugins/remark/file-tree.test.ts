import { MarkdownRenderer } from '@repo/markdown/renderer';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/svelte';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

import { renderDocMarkdown } from '../../markdown.config.js';
import { prepareFileTrees } from './file-tree.js';

const source = [
	'---',
	'description: Example',
	'---',
	'',
	'<!-- godeco:tree -->',
	'```text',
	'routes/',
	'  (menu)/',
	'    +page.tscn',
	'  +layout.tscn',
	'```'
].join('\n');

const animation = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeAll(() => {
	Object.defineProperty(Element.prototype, 'animate', {
		configurable: true,
		value: () => ({ cancel() {}, effect: null, onfinish: null })
	});
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	);
});

afterEach(cleanup);
afterAll(() => {
	if (animation) Object.defineProperty(Element.prototype, 'animate', animation);
	else Reflect.deleteProperty(Element.prototype, 'animate');
	vi.unstubAllGlobals();
});

describe('website file tree', () => {
	it('renders a marked text block as an interactive tree', async () => {
		const document = await renderDocMarkdown(source);
		render(MarkdownRenderer, { document, components: markdownComponents });
		const tree = screen.getByRole('tree', { name: 'File tree' });
		const folder = within(tree).getByRole('treeitem', { name: '(menu)' });
		expect(folder.getAttribute('aria-expanded')).toBe('false');
		await fireEvent.click(folder);
		expect(folder.getAttribute('aria-expanded')).toBe('true');
		expect(within(tree).getByRole('treeitem', { name: '+page.tscn' })).toBeTruthy();
	});

	it('does not interpret markers in fenced examples or ordinary text blocks', async () => {
		const example = '````markdown\n<!-- godeco:tree -->\n```text\nexample/\n```\n````';
		expect(prepareFileTrees(example)).toBe(example);
		const document = await renderDocMarkdown('```text\nroutes/\n```');
		render(MarkdownRenderer, { document, components: markdownComponents });
		expect(screen.queryByRole('tree')).toBeNull();
		expect(screen.getByText('routes/')).toBeTruthy();
	});

	it('supports multiple trees without exposing marker syntax', async () => {
		const document = await renderDocMarkdown(
			`${source}\n\n<!-- godeco:tree -->\n\`\`\`text\nassets/\n  icon.svg\n\`\`\``
		);
		render(MarkdownRenderer, { document, components: markdownComponents });
		expect(screen.getAllByRole('tree', { name: 'File tree' })).toHaveLength(2);
		expect(screen.getByRole('treeitem', { name: 'icon.svg' })).toBeTruthy();
	});

	it('keeps expansion state separate for similar folder paths', async () => {
		const document = await renderDocMarkdown(
			[
				'<!-- godeco:tree -->',
				'```text',
				'a-b/',
				'  one.txt',
				'a/',
				'  b/',
				'    two.txt',
				'```'
			].join('\n')
		);
		render(MarkdownRenderer, { document, components: markdownComponents });
		const first = screen.getByRole('treeitem', { name: 'a-b' });
		const nested = screen.getByRole('treeitem', { name: 'b' });
		await fireEvent.click(first);
		expect(first.getAttribute('aria-expanded')).toBe('false');
		await fireEvent.click(nested);
		expect(nested.getAttribute('aria-expanded')).toBe('true');
		expect(first.getAttribute('aria-expanded')).toBe('false');
	});

	it('opens requested folders and their ancestors and disables specified entries', async () => {
		const document = await renderDocMarkdown(
			[
				'<!-- godeco:tree -->',
				'<!-- godeco:tree-options',
				'{"open":["routes/(menu)/settings"],"disabled":["addons","routes/(menu)/disabled.txt"]}',
				'-->',
				'```text',
				'addons/',
				'  plugin.gd',
				'routes/',
				'  (menu)/',
				'    settings/',
				'      +page.tscn',
				'    disabled.txt',
				'  (game)/',
				'    +page.tscn',
				'```'
			].join('\n')
		);
		render(MarkdownRenderer, { document, components: markdownComponents });
		const tree = screen.getByRole('tree', { name: 'File tree' });
		const addons = within(tree).getByRole('treeitem', { name: 'addons' });
		expect(addons.getAttribute('aria-disabled')).toBe('true');
		await fireEvent.click(addons);
		expect(addons.getAttribute('aria-expanded')).toBe('true');
		expect(
			within(tree).getByRole('treeitem', { name: 'plugin.gd' }).getAttribute('aria-disabled')
		).toBe('true');
		expect(
			within(tree).getByRole('treeitem', { name: '(menu)' }).getAttribute('aria-expanded')
		).toBe('true');
		expect(
			within(tree).getByRole('treeitem', { name: 'settings' }).getAttribute('aria-expanded')
		).toBe('true');
		expect(
			within(tree)
				.getByRole('treeitem', { name: 'disabled.txt' })
				.getAttribute('aria-disabled')
		).toBe('true');
		expect(
			within(tree).getByRole('treeitem', { name: '(game)' }).getAttribute('aria-expanded')
		).toBe('false');
	});

	it('validates options and their paths', async () => {
		const withOptions = (options: string) =>
			source.replace(
				'<!-- godeco:tree -->',
				`<!-- godeco:tree -->\n<!-- godeco:tree-options\n${options}\n-->`
			);
		await expect(renderDocMarkdown(withOptions('{'))).rejects.toThrow(
			'Invalid file tree options JSON'
		);
		await expect(renderDocMarkdown(withOptions('{"open":["routes/missing"]}'))).rejects.toThrow(
			'Unknown file tree path'
		);
		await expect(
			renderDocMarkdown(withOptions('{"open":["routes/+layout.tscn"]}'))
		).rejects.toThrow('must be a folder');
		await expect(renderDocMarkdown(withOptions('{"disabled":"routes"}'))).rejects.toThrow(
			'must be an array of paths'
		);
		await expect(renderDocMarkdown(withOptions('{"opened":[]}'))).rejects.toThrow(
			'Unknown file tree option'
		);
		expect(() =>
			prepareFileTrees('<!-- godeco:tree -->\n<!-- godeco:tree-options\n{}')
		).toThrow('Unclosed file tree options');
	});

	it('keeps options local to each tree', async () => {
		const tree = [
			'<!-- godeco:tree -->',
			'<!-- godeco:tree-options {"open":["routes/(menu)"]} -->',
			'```text',
			'routes/',
			'  (menu)/',
			'    +page.tscn',
			'```'
		].join('\n');
		const document = await renderDocMarkdown(
			`${tree}\n\n${source.slice(source.indexOf('<!-- godeco:tree -->'))}`
		);
		render(MarkdownRenderer, { document, components: markdownComponents });
		const trees = screen.getAllByRole('tree', { name: 'File tree' });
		expect(
			within(trees[0]).getByRole('treeitem', { name: '(menu)' }).getAttribute('aria-expanded')
		).toBe('true');
		expect(
			within(trees[1]).getByRole('treeitem', { name: '(menu)' }).getAttribute('aria-expanded')
		).toBe('false');
	});

	it('reports malformed markers and invalid tree structures', async () => {
		expect(() => prepareFileTrees('<!-- godeco:tree -->\nNot a code block')).toThrow(
			'must precede a text code block'
		);
		await expect(
			renderDocMarkdown(source.replace('    +page.tscn', '   +page.tscn'))
		).rejects.toThrow('two-space indentation');
		await expect(
			renderDocMarkdown(source.replace('  +layout.tscn', '  (menu)/'))
		).rejects.toThrow('Duplicate file tree entry');
	});
});
