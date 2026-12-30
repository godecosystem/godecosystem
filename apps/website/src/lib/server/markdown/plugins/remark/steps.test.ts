import {
	createMarkdownProcessor,
	defaultRehypePlugins,
	defaultRemarkPlugins
} from '@repo/markdown';
import { MarkdownRenderer } from '@repo/markdown/renderer';
import { cleanup, render, screen, within } from '@testing-library/svelte';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

import { renderDocMarkdown } from '../../markdown.config.js';
import { remarkFileTree } from './file-tree.js';
import { prepareAgentMarkdown, prepareDocMarkdown } from './index.js';
import { prepareSteps, remarkSteps } from './steps.js';

beforeAll(() => {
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
afterAll(() => vi.unstubAllGlobals());

describe('website steps', () => {
	it('creates portable Markdown without Godeco app markers or options', () => {
		const source = [
			'---',
			'description: Portable documentation',
			'---',
			'',
			'<!-- godeco:steps -->',
			'',
			'1. **Install**',
			'',
			'   Install the addon.',
			'',
			'<!-- godeco:tree -->',
			'<!-- godeco:tree-options',
			'{"open":["routes"]}',
			'-->',
			'```text',
			'routes/',
			'  +page.tscn',
			'```'
		].join('\n');
		const portable = prepareAgentMarkdown(source);
		expect(portable).toContain('description: Portable documentation');
		expect(portable).toContain('1. **Install**');
		expect(portable).toContain('```text');
		expect(portable).not.toContain('godeco');
		expect(portable).not.toContain('godeco:tree-options');
	});

	it('renders marked ordered lists as steps with Markdown bodies', async () => {
		const processor = createMarkdownProcessor({
			components: markdownComponents,
			remarkPlugins: [...defaultRemarkPlugins, remarkFileTree, remarkSteps],
			rehypePlugins: [...defaultRehypePlugins],
			syntaxHighlighting: false
		});
		const source = [
			'<!-- godeco:steps -->',
			'',
			'2. **Install**',
			'',
			'   Install **the addon**.',
			'',
			'   - One',
			'   - Two',
			'',
			'3. **Run `Router`**',
			'',
			'   ```gdscript',
			'   Router.goto("/main")',
			'   ```'
		].join('\n');
		const document = await processor.toHast(prepareDocMarkdown(source));
		const { container } = render(MarkdownRenderer, {
			document,
			components: markdownComponents
		});
		const steps = container.querySelector<HTMLOListElement>('ol[data-slot="steps"]');
		expect(steps?.getAttribute('start')).toBe('2');
		expect(steps?.querySelectorAll(':scope > li[data-slot="step"]')).toHaveLength(2);
		expect(screen.getByText('Install')).toBeTruthy();
		expect(screen.getByText('Run Router')).toBeTruthy();
		expect(screen.getByText('the addon').tagName).toBe('STRONG');
		if (!steps) throw new Error('Expected rendered steps');
		expect(within(steps).getByText('One')).toBeTruthy();
		expect(container.querySelector('pre')?.textContent).toContain('Router.goto("/main")');
	});

	it('leaves ordinary lists, frontmatter and fenced examples alone', async () => {
		const example = '````markdown\n<!-- godeco:steps -->\n1. **Example**\n````';
		expect(prepareSteps(example)).toBe(example);
		const frontmatter = '---\ndescription: |\n  <!-- godeco:steps -->\n---\n\nText.';
		expect(prepareSteps(frontmatter)).toBe(frontmatter);
		const document = await renderDocMarkdown('1. **Ordinary**\n2. Another item');
		const { container } = render(MarkdownRenderer, {
			document,
			components: markdownComponents
		});
		expect(container.querySelector('ol[data-slot="steps"]')).toBeNull();
		expect(container.querySelectorAll('ol > li')).toHaveLength(2);
	});

	it('supports multiple marked lists alongside a file tree', async () => {
		const document = await renderDocMarkdown(
			[
				'<!-- godeco:steps -->',
				'',
				'1. **First**',
				'',
				'<!-- godeco:tree -->',
				'```text',
				'routes/',
				'  +page.tscn',
				'```',
				'',
				'<!-- godeco:steps -->',
				'',
				'1. **Second**'
			].join('\n')
		);
		const { container } = render(MarkdownRenderer, {
			document,
			components: markdownComponents
		});
		expect(container.querySelectorAll('ol[data-slot="steps"]')).toHaveLength(2);
		expect(screen.getByRole('tree', { name: 'File tree' })).toBeTruthy();
	});

	it('rejects invalid markers and step titles', async () => {
		for (const source of [
			'<!-- godeco:steps -->\n\nText.',
			'<!-- godeco:steps -->\n\n- **Not ordered**',
			'<!-- godeco:steps -->\n\n1. Missing bold title',
			'<!-- godeco:steps -->\n\n1. **Title** and extra text',
			'<!-- godeco:steps -->\n\n1. **[Link](https://example.com)**'
		]) {
			await expect(renderDocMarkdown(source)).rejects.toThrow(/Steps marker|bold title/);
		}
	});
});
