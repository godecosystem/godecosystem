import { readFile } from 'node:fs/promises';

import * as Collapsible from '@repo/ui/collapsible';
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { expect, it } from 'vitest';

import { defineMarkdownComponents } from './component-registry.js';
import { createMarkdownProcessor, process } from './index.js';
import RegisteredComponent from './registered-component-test-fixture.svelte';
import { MarkdownRenderer } from './renderer/index.js';

it('server-renders an example with a registered preview and collapsible file source', async () => {
	const components = defineMarkdownComponents({
		example: { Counter: { component: RegisteredComponent } },
		collapsible: {
			Root: { component: Collapsible.Root },
			Trigger: { component: Collapsible.Trigger },
			Content: { component: Collapsible.Content }
		}
	});
	const processor = createMarkdownProcessor({
		components,
		fileReader: { files: { 'example.ts': 'export const value = 1;' } }
	});
	const markdown = [
		'import { Counter } from "example"',
		'import { Root as Collapse, Trigger as Toggle, Content } from "collapsible"',
		'',
		'<Example.Root>',
		'<Example.Preview>',
		'<Counter />',
		'</Example.Preview>',
		'<Example.Source>',
		'<Collapse>',
		'<Toggle>View source</Toggle>',
		'<Content>',
		'<FileReader file="example.ts" />',
		'</Content>',
		'</Collapse>',
		'</Example.Source>',
		'</Example.Root>'
	].join('\n');
	const document = await processor.toHast(markdown);
	const { body } = render(MarkdownRenderer, { props: { document, components } });
	expect(body).toContain('data-slot="example-preview"');
	expect(body).toContain('Count: 0');
	expect(body).toContain('View source');
	expect(body).not.toContain('export const value');
});

it('renders registered components in server HTML', async () => {
	const components = defineMarkdownComponents({
		example: {
			Counter: { component: RegisteredComponent, props: { label: { enum: ['Clicks'] } } }
		}
	});
	const processor = createMarkdownProcessor({ components, syntaxHighlighting: false });
	const document = await processor.toHast(
		'import { Counter } from "example"\n\n<Counter label="Clicks" />'
	);
	const { body } = render(MarkdownRenderer, { props: { document, components } });
	expect(body).toContain('Clicks: 0');
	expect(body).not.toContain('data-markdown-component');
});

it('renders server-processed Markdown on the server without injecting HTML', async () => {
	const processor = createMarkdownProcessor({ syntaxHighlighting: false });
	const document = await processor.toHast('# Hello\n\n`<script>alert(1)</script>`');
	const { body } = render(MarkdownRenderer, { props: { document } });
	expect(body).toContain('id="md-hello"');
	expect(body).toContain('&lt;script>alert(1)&lt;/script>');
	expect(body).not.toContain('<script>');
});

it('keeps example headings, tables, footnotes and code in the server HTML', async () => {
	const source = await readFile(new URL('./md-examples/syntax.md', import.meta.url), 'utf8');
	const { hast } = await process(source);
	const { body } = render(MarkdownRenderer, { props: { document: hast } });
	const document = new JSDOM(body).window.document;
	expect(document.querySelector('h2#md-headings')).not.toBeNull();
	expect(document.querySelector('table tbody tr td')).not.toBeNull();
	expect(document.querySelector('a[data-footnote-ref]')).not.toBeNull();
	expect(
		document.querySelector('[data-slot="code-block-line"] .markdown-code-token')
	).not.toBeNull();
	expect(
		document.querySelector('[data-slot="alert"][data-alert-type="note"]')?.textContent
	).toContain('Useful information');
	expect(
		document.querySelector('[data-alert-type="note"] > [data-slot="alert-description"]')
			?.textContent
	).toContain('Useful information');
	expect(
		document.querySelector('[data-slot="code-group"] [role="tab"][aria-selected="true"]')
			?.textContent
	).toBe('npm');
	expect(
		document.querySelector('[data-slot="code-group"] [role="tabpanel"]')?.textContent
	).toContain('npm install');
	expect(document.querySelector('ol[data-slot="steps"]')?.getAttribute('start')).toBe('2');
	expect(document.querySelectorAll('ol[data-slot="steps"] > li[data-slot="step"]')).toHaveLength(
		2
	);
});
