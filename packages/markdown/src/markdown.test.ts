import { Blob } from 'node:buffer';

import { Button } from '@repo/ui/button';
import * as Collapsible from '@repo/ui/collapsible';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/svelte';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import CodeGroupTestFixture from './code-group-test-fixture.svelte';
import { defineMarkdownComponents } from './component-registry.js';
import {
	createMarkdownProcessor,
	MarkdownValidationError,
	parseHast,
	process,
	validate
} from './index.js';
import RegisteredComponent from './registered-component-test-fixture.svelte';
import { defineNodeResolver, MarkdownRenderer } from './renderer/index.js';

const animateDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeAll(() => {
	vi.stubGlobal('Blob', Blob);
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
	if (animateDescriptor) Object.defineProperty(Element.prototype, 'animate', animateDescriptor);
	else Reflect.deleteProperty(Element.prototype, 'animate');
});

describe('Markdown processing and rendering', () => {
	it('composes independent examples with registered previews, controls and collapsible source', async () => {
		const components = defineMarkdownComponents({
			example: {
				Counter: { component: RegisteredComponent, props: { label: { enum: ['Clicks'] } } }
			},
			collapsible: {
				Root: { component: Collapsible.Root },
				Trigger: { component: Collapsible.Trigger },
				Content: { component: Collapsible.Content }
			},
			button: { Button: { component: Button } }
		});
		const processor = createMarkdownProcessor({
			components,
			fileReader: { files: { './example.ts': 'const value = 1;' } }
		});
		const source = [
			'import { Counter } from "example"',
			'import { Root as Collapse, Trigger as Toggle, Content as Content } from "collapsible"',
			'import { Button } from "button"',
			'',
			'<Example.Root>',
			'<Example.Preview>',
			'<Counter label="Clicks" />',
			'</Example.Preview>',
			'<Example.Controls>',
			'Controls text',
			'</Example.Controls>',
			'<Example.Source>',
			'<Collapse>',
			'<Toggle>View source</Toggle>',
			'<Content>',
			'<FileReader file="./example.ts" />',
			'</Content>',
			'</Collapse>',
			'</Example.Source>',
			'</Example.Root>',
			'',
			'<Example.Root>',
			'<Example.Preview>',
			'<Button>Save</Button>',
			'</Example.Preview>',
			'<Example.Source>',
			'',
			'```ts',
			'const fenced = true;',
			'```',
			'',
			'</Example.Source>',
			'</Example.Root>'
		].join('\n');
		const { hast, pureText } = await processor.process(source);
		const { container } = render(MarkdownRenderer, { document: hast, components });
		expect(container.querySelectorAll('[data-slot="example"]')).toHaveLength(2);
		expect(container.querySelector('[data-slot="example-controls"]')?.textContent).toContain(
			'Controls text'
		);
		expect(pureText).toContain('const value = 1;');
		expect(pureText).toContain('const fenced = true;');
		expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'Clicks: 0' }));
		expect(screen.getByRole('button', { name: 'Clicks: 1' })).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'View source' }));
		expect(container.querySelector('[data-slot="example-source"]')?.textContent).toContain(
			'const value = 1;'
		);
		expect(container.querySelector('.markdown-code-token')).not.toBeNull();
	});

	it('rejects unsafe example syntax and forged example markers', async () => {
		for (const source of [
			'<Example.Root class="anything" />',
			'<Example.Preview onclick="bad" />',
			'<Example.Source value={1} />',
			'<Example.Unknown />',
			'Inline <Example.Preview />'
		])
			expect((await validate(source)).success, source).toBe(false);
		for (const properties of [
			{ dataExample: 'unknown' },
			{ dataExample: 'root', dataCodeGroup: true },
			{ dataExample: 'root', className: ['injected'] }
		])
			expect(() =>
				parseHast({
					type: 'root',
					children: [{ type: 'element', tagName: 'div', properties, children: [] }]
				})
			).toThrow(MarkdownValidationError);
	});

	it('includes only explicitly allowed files and preserves their source and directives', async () => {
		const content = 'const first = 1;\r\nconst second = 2;\r\n';
		const processor = createMarkdownProcessor({
			fileReader: { files: { './examples/example.ts': content, 'empty.txt': '' } }
		});
		const source =
			'<Example.Source>\n<FileReader file="./examples/example.ts" title="Example" showLineNumbers />\n</Example.Source>';
		expect((await validate(source)).success).toBe(false);
		const result = await processor.process(source);
		expect((await processor.validate(source)).success).toBe(true);
		expect(result.cleanMarkdown).toContain('<FileReader');
		expect(result.pureText).toBe(content.trim());
		const pre = JSON.stringify(result.hast);
		expect(pre).toContain('dataCodeTitle');
		expect(pre).toContain('dataCodeStartLine');
		const { container } = render(MarkdownRenderer, { document: result.hast });
		expect(container.querySelector('[data-slot="example-source"]')?.textContent).toContain(
			'const first'
		);
		expect(container.querySelector('.markdown-code-token')).not.toBeNull();
		const code = result.hast.children[0];
		if (!code || code.type !== 'element') throw new Error('Expected Example.Source');
		const preNode = code.children[0];
		if (!preNode || preNode.type !== 'element') throw new Error('Expected pre');
		const codeNode = preNode.children[0];
		if (!codeNode || codeNode.type !== 'element') throw new Error('Expected code');
		const text = (node: typeof codeNode): string =>
			node.children
				.map((child) =>
					child.type === 'text'
						? child.value
						: child.type === 'element'
							? text(child)
							: ''
				)
				.join('');
		expect(text(codeNode)).toBe(content);
		const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText }
		});
		try {
			await fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
			expect(writeText).toHaveBeenCalledWith(content);
		} finally {
			if (clipboardDescriptor)
				Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
			else Reflect.deleteProperty(navigator, 'clipboard');
		}
		expect(await processor.toHast('<FileReader file="empty.txt" />')).toBeDefined();
	});

	it('uses code block options for FileReader without an implicit title', async () => {
		const processor = createMarkdownProcessor({
			fileReader: { files: { 'example.ts': 'one\ntwo\nthree' } }
		});
		const plain = JSON.stringify(await processor.toHast('<FileReader file="example.ts" />'));
		expect(plain).not.toContain('dataCodeTitle');

		const configured = JSON.stringify(
			await processor.toHast(
				'<FileReader file="example.ts" title="Example" caption="Source" showLineNumbers="5" highlight="1" diffAdd="2" diffRemove="3" />'
			)
		);
		expect(configured).toContain('"dataCodeTitle":"Example"');
		expect(configured).toContain('"dataCodeCaption":"Source"');
		expect(configured).toContain('"dataCodeStartLine":5');
		expect(configured).toContain('"dataCodeHighlight":"1"');
		expect(configured).toContain('"dataCodeDiffAdd":"2"');
		expect(configured).toContain('"dataCodeDiffRemove":"3"');
	});

	it('rejects invalid, unlisted, unsafe and oversized file inclusions', async () => {
		const processor = createMarkdownProcessor({
			fileReader: {
				files: { 'file.ts': 'content longer than twenty characters', '../secret': 'secret' }
			},
			limits: { maxSourceLength: 80 }
		});
		for (const source of [
			'<FileReader file="missing.ts" />',
			'<FileReader file="../secret" />',
			'<FileReader file="/file.ts" />',
			'<FileReader file="C:\\\\file.ts" />',
			'<FileReader file="file.ts" file="file.ts" />',
			'<FileReader file={name} />',
			'<FileReader file="file.ts" onclick="bad" />',
			'<FileReader file="file.ts" showLineNumbers="yes" />',
			'<FileReader file="file.ts" highlight="1-" />',
			'<FileReader file="file.ts">content</FileReader>'
		])
			expect((await processor.validate(source)).success, source).toBe(false);
		await expect(processor.toHast('<FileReader file="missing.ts" />')).rejects.toThrow(
			MarkdownValidationError
		);
	});

	it('counts every included file against the exact configured source limit', async () => {
		const content = 'file contents';
		const source = '<FileReader file="file.ts" />\n\n<FileReader file="file.ts" />';
		const limit = source.length + content.length * 2;
		const options = { fileReader: { files: { 'file.ts': content } } };
		expect(
			(
				await createMarkdownProcessor({
					...options,
					limits: { maxSourceLength: limit }
				}).validate(source)
			).success
		).toBe(true);
		const result = await createMarkdownProcessor({
			...options,
			limits: { maxSourceLength: limit - 1 }
		}).validate(source);
		expect(result.success).toBe(false);
		expect(result.diagnostics[0]?.code).toBe('file-reader-size');
	});

	it('renders explicitly registered imports and their interactive components', async () => {
		const components = defineMarkdownComponents({
			example: {
				Counter: {
					component: RegisteredComponent,
					props: { label: { enum: ['Clicks'] } }
				}
			}
		});
		const processor = createMarkdownProcessor({ components, syntaxHighlighting: false });
		const source = 'import { Counter as Clicker } from "example"\n\n<Clicker label="Clicks" />';
		expect((await validate(source)).success).toBe(false);
		const result = await processor.process(source);
		expect(await processor.toHast(result.cleanMarkdown)).toEqual(result.hast);
		expect(() => parseHast(result.hast)).toThrow(MarkdownValidationError);
		render(MarkdownRenderer, { document: JSON.parse(JSON.stringify(result.hast)), components });
		await fireEvent.click(screen.getByRole('button', { name: 'Clicks: 0' }));
		expect(screen.getByRole('button', { name: 'Clicks: 1' })).toBeTruthy();
	});

	it('rejects invalid imports, props, expressions and forged component trees', async () => {
		const components = defineMarkdownComponents({
			example: {
				Counter: { component: RegisteredComponent, props: { label: { enum: ['Clicks'] } } }
			}
		});
		const processor = createMarkdownProcessor({ components, syntaxHighlighting: false });
		for (const source of [
			'import Counter from "example"\n\n<Counter />',
			'import "example"',
			'import { Counter } from "other"\n\n<Counter />',
			'import { Counter } from "example"\n\n<Counter label="Wrong" />',
			'import { Counter } from "example"\n\n<Counter onclick="alert(1)" />',
			'import { Counter } from "example"\n\n<Counter label={alert(1)} />',
			'import { Counter } from "example"\n\n<Counter {...props} />',
			'import { Counter } from "example"\n\nexport const x = alert(1)',
			'<Counter />'
		])
			expect((await processor.validate(source)).success, source).toBe(false);
		const document = await processor.toHast('import { Counter } from "example"\n\n<Counter />');
		const forged = structuredClone(document);
		const node = forged.children[0];
		if (!node || node.type !== 'element') throw new Error('Expected component node');
		node.properties.dataMarkdownComponent = JSON.stringify({
			source: 'example',
			name: 'Counter',
			props: { label: 'Wrong' }
		});
		expect(() => parseHast(forged, {}, components)).toThrow(MarkdownValidationError);
		expect(() => render(MarkdownRenderer, { document: forged, components })).toThrow(
			MarkdownValidationError
		);
		expect(() => render(MarkdownRenderer, { document })).toThrow(MarkdownValidationError);
	});

	it('validates component prop types and preserves Markdown children and text', async () => {
		const components = defineMarkdownComponents({
			example: {
				Counter: {
					component: RegisteredComponent,
					props: {
						initial: { type: 'number', required: true },
						disabled: { type: 'boolean' },
						href: { type: 'string' }
					}
				}
			}
		});
		const processor = createMarkdownProcessor({ components, syntaxHighlighting: false });
		const prefix = 'import { Counter } from "example"\n\n';
		const source = `${prefix}<Counter initial="3" disabled href="/safe">\n\nFirst **bold**.\n\nSecond.\n\n</Counter>`;
		const result = await processor.process(source);
		expect(result.pureText).toBe('First bold.\n\nSecond.');
		render(MarkdownRenderer, { document: result.hast, components });
		expect(screen.getByRole('button', { name: 'Count: 3' }).hasAttribute('disabled')).toBe(
			true
		);
		expect(screen.getByRole('link', { name: 'Link' }).getAttribute('href')).toBe('/safe');
		expect(screen.getByText('bold').tagName).toBe('STRONG');
		for (const markup of [
			'<Counter />',
			'<Counter initial="Infinity" />',
			'<Counter initial="1" disabled="invalid" />',
			'<Counter initial="1" href="javascript:alert(1)" />'
		])
			expect((await processor.validate(prefix + markup)).success, markup).toBe(false);
	});

	it('isolates concurrent imports and initializes configured plugins once', async () => {
		const components = defineMarkdownComponents({
			one: { Counter: { component: RegisteredComponent } },
			two: { Counter: { component: RegisteredComponent } }
		});
		let initializations = 0;
		const processor = createMarkdownProcessor({
			components,
			syntaxHighlighting: false,
			rehypePlugins: [
				() => {
					initializations++;
				}
			]
		});
		const [first, second] = await Promise.all([
			processor.toHast('import { Counter as Item } from "one"\n\n<Item />'),
			processor.toHast('import { Counter as Item } from "two"\n\n<Item />')
		]);
		expect(JSON.stringify(first)).toContain('one');
		expect(JSON.stringify(second)).toContain('two');
		expect(initializations).toBe(1);
	});

	it('processes the imported feature examples and renders serialized server data', async () => {
		const source = await import('./md-examples/syntax.md?raw').then((module) => module.default);
		const result = await process(source);
		const hast: unknown = JSON.parse(JSON.stringify(result.hast));
		const { container } = render(MarkdownRenderer, { document: hast });

		expect(result.metadata.description).toBe('Examples of markdown and the resulting output.');
		expect(result.bodyMarkdown.trimStart().startsWith('## Headings')).toBe(true);
		expect(screen.getByRole('heading', { name: /Headings/ }).id).toBe('headings');
		expect(container.querySelector('table')).not.toBeNull();
		expect(container.querySelector('input[type="checkbox"]:disabled')).not.toBeNull();
		expect(container.querySelector('[data-slot="code-block-line"]')).not.toBeNull();
		expect(container.querySelector('.markdown-code-token')).not.toBeNull();
		const footnoteLink = container.querySelector('a[data-footnote-ref]');
		expect(footnoteLink?.getAttribute('href')).toBeTruthy();
		expect(container.querySelector(footnoteLink?.getAttribute('href') ?? '')).not.toBeNull();
	});

	it('rejects unsafe markup, expressions, URLs and injected HAST', async () => {
		for (const source of [
			'<script>alert(1)</script>',
			'<img src="x" onerror="alert(1)" />',
			'{alert(1)}',
			'[bad](javascript:alert(1))',
			'![bad](data:text/html,hi)'
		]) {
			expect((await validate(source)).success, source).toBe(false);
		}
		for (const properties of [
			{ href: 'javascript:alert(1)' },
			{ onClick: 'alert(1)' },
			{ style: 'background:url(javascript:alert(1))' }
		]) {
			expect(() =>
				parseHast({
					type: 'root',
					children: [{ type: 'element', tagName: 'a', properties, children: [] }]
				})
			).toThrow(MarkdownValidationError);
		}
		expect(() =>
			parseHast({
				type: 'root',
				children: [{ type: 'element', tagName: 'script', properties: {}, children: [] }]
			})
		).toThrow(MarkdownValidationError);
	});

	it('renders escaped text as text and updates when the document changes', async () => {
		const first = await process('`<img src=x onerror=alert(1)>`');
		const second = await process('## Updated');
		const view = render(MarkdownRenderer, { document: first.hast });
		expect(view.container.textContent).toContain('<img src=x onerror=alert(1)>');
		expect(view.container.querySelector('img')).toBeNull();
		await view.rerender({ document: second.hast });
		expect(screen.getByRole('heading', { name: /Updated/ }).id).toBe('updated');
	});

	it('uses unprefixed heading slugs and resolves local links while keeping IDs unique', async () => {
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		const document = await processor.toHast(
			[
				'## Signals and animations',
				'## Signals and animations',
				'[Jump](#signals-and-animations)',
				'[Heading text](#Signals%20and%20animations)',
				'## !!!',
				'## section'
			].join('\n\n')
		);
		const { container } = render(MarkdownRenderer, { document });
		expect([...container.querySelectorAll('h2')].map((heading) => heading.id)).toEqual([
			'signals-and-animations',
			'signals-and-animations-1',
			'section',
			'section-1'
		]);
		for (const name of ['Jump', 'Heading text'])
			expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(
				'#signals-and-animations'
			);
	});

	it('rejects malformed and duplicate IDs in serialized documents', () => {
		const heading = (id: string) => ({
			type: 'element',
			tagName: 'h2',
			properties: { id },
			children: []
		});
		for (const children of [
			[heading('unsafe id')],
			[heading('')],
			[heading('same'), heading('same')]
		])
			expect(() => parseHast({ type: 'root', children })).toThrow(MarkdownValidationError);
	});

	it('renders titled code groups, preserves fence options and switches tabs', async () => {
		const source =
			'<CodeGroup value="Python">\n\t```js title="JavaScript" showLineNumbers\n\tconsole.log("hi")\n\t```\n\n\t```py title="Python" caption="Example"\n\tprint("hi")\n\t```\n</CodeGroup>';
		const processor = createMarkdownProcessor();
		const result = await processor.process(source);
		expect(await processor.toHast(result.cleanMarkdown)).toEqual(result.hast);
		expect(result.pureText).toContain('console.log("hi")\n\nprint("hi")');
		const { container } = render(MarkdownRenderer, {
			document: JSON.parse(JSON.stringify(result.hast))
		});
		expect(screen.getByRole('tab', { name: 'Python' }).getAttribute('aria-selected')).toBe(
			'true'
		);
		expect(screen.getByText('Example')).toBeTruthy();
		expect(container.querySelector('.markdown-code-token')).not.toBeNull();
		await fireEvent.click(screen.getByRole('tab', { name: 'JavaScript' }));
		expect(screen.getByRole('tab', { name: 'JavaScript' }).getAttribute('aria-selected')).toBe(
			'true'
		);
		expect(screen.getByRole('tabpanel').textContent).toContain('console.log');
		const overridden = render(MarkdownRenderer, {
			document: result.hast,
			renderers: { pre: defineNodeResolver(() => ({ kind: 'omit' })) }
		});
		expect(overridden.container.querySelector('[data-slot="code-block"]')).toBeNull();
	});

	it('defaults to the first tab and synchronizes groups through an ancestor context', async () => {
		const group = (context = '') =>
			`<CodeGroup${context}>\n\`\`\`bash title="npm"\nnpm install\n\`\`\`\n\n\`\`\`bash title="bun"\nbun install\n\`\`\`\n</CodeGroup>`;
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		const standalone = render(MarkdownRenderer, { document: await processor.toHast(group()) });
		expect(screen.getByRole('tab', { name: 'npm' }).getAttribute('aria-selected')).toBe('true');
		standalone.unmount();
		const document = await processor.toHast(
			[group(' contextId="package-manager"'), group(' contextId="package-manager"')].join(
				'\n\n'
			)
		);
		render(CodeGroupTestFixture, { document });
		const lists = screen.getAllByRole('tablist');
		await fireEvent.click(within(lists[0]).getByRole('tab', { name: 'bun' }));
		expect(
			within(lists[1]).getByRole('tab', { name: 'bun' }).getAttribute('aria-selected')
		).toBe('true');
		expect(screen.getAllByRole('tabpanel')).toHaveLength(2);
	});

	it('rejects invalid groups and unsafe serialized group trees', async () => {
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		for (const source of [
			'<CodeGroup />',
			'<CodeGroup>\n```js\nno title\n```\n</CodeGroup>',
			'<CodeGroup>\n```js title=" "\na\n```\n</CodeGroup>',
			'<CodeGroup>\n```js title="same"\na\n```\n\n```js title="same"\nb\n```\n</CodeGroup>',
			'<CodeGroup value="missing">\n```js title="js"\na\n```\n</CodeGroup>',
			'<CodeGroup contextId="">\n```js title="js"\na\n```\n</CodeGroup>',
			'<CodeGroup value={alert(1)}>\n```js title="js"\na\n```\n</CodeGroup>',
			'<CodeGroup unexpected="x">\n```js title="js"\na\n```\n</CodeGroup>',
			'<CodeGroup>\ntext\n</CodeGroup>'
		])
			expect((await processor.validate(source)).success, source).toBe(false);
		for (const children of [
			[],
			[{ type: 'element', tagName: 'p', properties: {}, children: [] }],
			[{ type: 'element', tagName: 'pre', properties: {}, children: [] }]
		]) {
			expect(() =>
				parseHast({
					type: 'root',
					children: [
						{
							type: 'element',
							tagName: 'div',
							properties: { dataCodeGroup: true },
							children
						}
					]
				})
			).toThrow(MarkdownValidationError);
		}
	});

	it('escapes code group titles and requires an existing shared context', async () => {
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		const document = await processor.toHast(
			'<CodeGroup>\n```js title="<img src=x>"\na\n```\n</CodeGroup>'
		);
		const { container } = render(MarkdownRenderer, { document });
		expect(screen.getByRole('tab', { name: '<img src=x>' })).toBeTruthy();
		expect(container.querySelector('img')).toBeNull();
		const missing = await processor.toHast(
			'<CodeGroup contextId="missing">\n```js title="js"\na\n```\n</CodeGroup>'
		);
		expect(() => render(MarkdownRenderer, { document: missing })).toThrow(/No context found/);
	});

	it('renders numbered steps with Markdown bodies, code groups and extractable titles', async () => {
		const source = [
			'<Steps start="2">',
			'<Step title="Install">',
			'',
			'Install **dependencies**.',
			'',
			'<CodeGroup>',
			'```sh title="bun"',
			'bun install',
			'```',
			'</CodeGroup>',
			'',
			'</Step>',
			'<Step title="Run">',
			'',
			'Start the server.',
			'',
			'</Step>',
			'</Steps>'
		].join('\n');
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		const result = await processor.process(source);
		expect(await processor.toHast(result.cleanMarkdown)).toEqual(result.hast);
		expect(result.pureText).toContain('Install\n\nInstall dependencies.');
		expect(result.pureText).toContain('Run\n\nStart the server.');
		const { container } = render(MarkdownRenderer, {
			document: JSON.parse(JSON.stringify(result.hast))
		});
		const list = container.querySelector('ol[data-slot="steps"]');
		expect(list?.getAttribute('start')).toBe('2');
		expect(list?.querySelectorAll(':scope > li[data-slot="step"]')).toHaveLength(2);
		expect(list?.querySelector('[data-slot="step-number"]')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
		expect(list?.querySelector('strong')?.textContent).toBe('dependencies');
		expect(screen.getByRole('tab', { name: 'bun' })).toBeTruthy();
		const overridden = render(MarkdownRenderer, {
			document: result.hast,
			renderers: { strong: defineNodeResolver(() => ({ kind: 'omit' })) }
		});
		expect(overridden.container.querySelector('strong')).toBeNull();
	});

	it('rejects invalid steps syntax and injected step trees', async () => {
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		for (const source of [
			'<Steps />',
			'<Step title="Orphan">\nText\n</Step>',
			'<Steps>\nText\n</Steps>',
			'<Steps>\n<Step>\nText\n</Step>\n</Steps>',
			'<Steps>\n<Step title=" ">\nText\n</Step>\n</Steps>',
			'<Steps start={2}>\n<Step title="A">\nText\n</Step>\n</Steps>',
			'<Steps start="2.5">\n<Step title="A">\nText\n</Step>\n</Steps>',
			'<Steps start="9007199254740992">\n<Step title="A">\nText\n</Step>\n</Steps>',
			'<Steps>\n<Step title="A" onclick="alert(1)">\nText\n</Step>\n</Steps>'
		])
			expect((await processor.validate(source)).success, source).toBe(false);
		for (const children of [
			[],
			[{ type: 'element', tagName: 'li', properties: {}, children: [] }],
			[{ type: 'element', tagName: 'p', properties: { dataStepTitle: 'A' }, children: [] }]
		]) {
			expect(() =>
				parseHast({
					type: 'root',
					children: [
						{
							type: 'element',
							tagName: 'ol',
							properties: { dataSteps: true },
							children
						}
					]
				})
			).toThrow(MarkdownValidationError);
		}
		expect(() =>
			parseHast({
				type: 'root',
				children: [
					{
						type: 'element',
						tagName: 'li',
						properties: { dataStepTitle: 'Orphan' },
						children: []
					}
				]
			})
		).toThrow(MarkdownValidationError);
	});

	it('defaults numbering and escapes step titles while supporting nested steps', async () => {
		const source = [
			'<Steps>',
			'<Step title="<img src=x>">',
			'',
			'<Steps>',
			'<Step title="Inner">',
			'Nested text.',
			'</Step>',
			'</Steps>',
			'',
			'</Step>',
			'</Steps>'
		].join('\n');
		const document = await createMarkdownProcessor({ syntaxHighlighting: false }).toHast(
			source
		);
		const { container } = render(MarkdownRenderer, { document });
		const lists = container.querySelectorAll('ol[data-slot="steps"]');
		expect(lists).toHaveLength(2);
		expect(lists[0].hasAttribute('start')).toBe(false);
		expect(screen.getByText('<img src=x>')).toBeTruthy();
		expect(screen.getByText('Nested text.')).toBeTruthy();
		expect(container.querySelector('img')).toBeNull();
	});

	it('renders GitHub alerts with their labels, icons and Markdown content', async () => {
		const source = [
			'> [!NOTE]\n> Useful **information**.',
			'> [!TIP]\n>\n> Try this.\n>\n> More detail.\n>\n> - One\n> - Two\n>\n> > A nested quote',
			'> [!IMPORTANT]\n> Remember this.',
			'> [!WARNING]  \n> Be careful.',
			'> [!CAUTION]\n> Stop here.'
		].join('\n\n');
		const result = await process(source);
		render(MarkdownRenderer, { document: JSON.parse(JSON.stringify(result.hast)) });
		for (const label of ['Note', 'Tip', 'Important', 'Warning', 'Caution']) {
			const alert = screen.getByRole('region', { name: label });
			expect(alert.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
			expect(alert.textContent).not.toContain('[!');
		}
		expect(
			screen.getByRole('region', { name: 'Note' }).querySelector('strong')?.textContent
		).toBe('information');
		expect(screen.getByRole('region', { name: 'Tip' }).querySelectorAll('li')).toHaveLength(2);
		const tip = screen.getByRole('region', { name: 'Tip' });
		expect(tip.querySelectorAll(':scope > [data-slot="alert-description"]')).toHaveLength(2);
		expect(
			tip.querySelector('blockquote p:not([data-slot="alert-description"])')?.textContent
		).toBe('A nested quote');
		expect(
			screen
				.getByRole('region', { name: 'Note' })
				.querySelector(':scope > [data-slot="alert-description"] strong')?.textContent
		).toBe('information');
		expect(
			screen
				.getByRole('region', { name: 'Note' })
				.querySelector('[data-slot="alert-description"]')
				?.classList.contains('mt-2')
		).toBe(false);
		expect(screen.getByRole('region', { name: 'Warning' }).textContent).toContain(
			'Be careful.'
		);
		expect(
			screen.getByRole('region', { name: 'Important' }).classList.contains('text-important')
		).toBe(true);
		expect(result.cleanMarkdown).toContain('[!NOTE]');
	});

	it('renders default alerts and custom titles as escaped text', async () => {
		const source = [
			'> [!ALERT]\n> Default style.',
			'> [!NOTE][Custom Title]\n> First **paragraph**.',
			'> [!IMPORTANT][Read *this*]\n>\n> Second paragraph.',
			'[Custom Title]: https://example.com'
		].join('\n\n');
		const result = await process(source);
		const { container } = render(MarkdownRenderer, {
			document: JSON.parse(JSON.stringify(result.hast))
		});
		const plain = screen.getByRole('region', { name: 'Alert' });
		expect(plain.classList.contains('text-card-foreground')).toBe(true);
		expect(plain).toHaveProperty('textContent', expect.stringContaining('Default style.'));
		expect(
			screen.getByRole('region', { name: 'Custom Title' }).querySelector('strong')
				?.textContent
		).toBe('paragraph');
		expect(screen.getByRole('region', { name: 'Read *this*' }).textContent).toContain(
			'Second paragraph.'
		);
		expect(container.querySelector('a[href="https://example.com"]')).toBeNull();
		expect(result.cleanMarkdown).toContain('[!NOTE]');

		const hostile = {
			type: 'root',
			children: [
				{
					type: 'element',
					tagName: 'blockquote',
					properties: {
						dataAlertType: 'note',
						dataAlertTitle: '<img src=x onerror=alert(1)>'
					},
					children: []
				}
			]
		};
		const view = render(MarkdownRenderer, { document: hostile });
		expect(view.container.textContent).toContain('<img src=x onerror=alert(1)>');
		expect(view.container.querySelector('img')).toBeNull();
	});

	it('leaves normal, escaped, unknown and inline alert markers as blockquotes', async () => {
		const document = await createMarkdownProcessor({ syntaxHighlighting: false }).toHast(
			[
				'> A normal quote',
				'> \\[!NOTE]\n> Escaped',
				'> [!OTHER]\n> Unknown',
				'> [!NOTE] inline',
				'> [!NOTE][]\n> Empty title',
				'> [!NOTE][  ]\n> Blank title'
			].join('\n\n')
		);
		const { container } = render(MarkdownRenderer, { document });
		expect(container.querySelectorAll('blockquote')).toHaveLength(6);
		expect(container.querySelector('[data-slot="alert"]')).toBeNull();
		expect(container.textContent).toContain('[!NOTE]');
	});

	it('preserves alerts and escaped markers when normalized Markdown is reprocessed', async () => {
		const processor = createMarkdownProcessor({ syntaxHighlighting: false });
		const source = [
			'> [!ALERT]\n> Default',
			'> [!NOTE][Custom Title]\n> Note',
			'> [!IMPORTANT][Read *this*]\n> Important',
			'> [!WARNING]  \n> Warning',
			'> > [!TIP]\n> > Nested',
			'> \\[!NOTE]\n> Escaped',
			'> [!NOTE][  ]\n> Blank title',
			'[Custom Title]: https://example.com'
		].join('\n\n');
		const original = await processor.process(source);
		for (const normalized of [original.cleanMarkdown, await processor.normalize(source)]) {
			const roundTrip = await processor.toHast(normalized);
			expect(roundTrip).toEqual(original.hast);
			expect(normalized).toContain('> \\[!NOTE]');
		}
	});

	it('respects a custom blockquote formatter', async () => {
		const processor = createMarkdownProcessor({
			format: { handlers: { blockquote: () => '> Custom output' } }
		});
		expect(await processor.normalize('> [!NOTE]\n> Original')).toBe('> Custom output\n');
	});

	it('rejects invalid alert types in serialized trees', () => {
		expect(() =>
			parseHast({
				type: 'root',
				children: [
					{
						type: 'element',
						tagName: 'blockquote',
						properties: { dataAlertType: 'script' },
						children: []
					}
				]
			})
		).toThrow(MarkdownValidationError);
		expect(() =>
			parseHast({
				type: 'root',
				children: [
					{
						type: 'element',
						tagName: 'blockquote',
						properties: { dataAlertTitle: 'Title' },
						children: []
					}
				]
			})
		).toThrow(MarkdownValidationError);
	});

	it('supports renderer overrides but rejects an unsafe document at the rendering boundary', async () => {
		const document = await createMarkdownProcessor({ syntaxHighlighting: false }).toHast(
			'Keep **hidden**'
		);
		const view = render(MarkdownRenderer, {
			document,
			renderers: { strong: defineNodeResolver(() => ({ kind: 'omit' })) }
		});
		expect(view.container.textContent).toContain('Keep');
		expect(view.container.textContent).not.toContain('hidden');
		const alert = await createMarkdownProcessor({ syntaxHighlighting: false }).toHast(
			'> [!NOTE]\n> Hidden description'
		);
		const overridden = render(MarkdownRenderer, {
			document: alert,
			renderers: { p: defineNodeResolver(() => ({ kind: 'omit' })) }
		});
		expect(overridden.container.textContent).not.toContain('Hidden description');
		expect(() =>
			render(MarkdownRenderer, {
				document: {
					type: 'root',
					children: [
						{
							type: 'element',
							tagName: 'img',
							properties: { src: 'javascript:alert(1)' },
							children: []
						}
					]
				}
			})
		).toThrow(MarkdownValidationError);
	});

	it('reports malformed frontmatter, code metadata and resource limits', async () => {
		const processor = createMarkdownProcessor({ limits: { maxSourceLength: 50 } });
		for (const source of [
			'---\nfoo: [\n---\ntext',
			'```js highlight{2-1}\nx\n```',
			'x'.repeat(51)
		]) {
			expect((await processor.validate(source)).success, source).toBe(false);
		}
	});

	it('reads validated frontmatter synchronously without validating Markdown elements', async () => {
		const processor = createMarkdownProcessor();
		const source = '---\ntitle: Button\ndescription: Actions\n---\n\n<script>bad</script>';
		expect(processor.readMetadata(source)).toEqual({ title: 'Button', description: 'Actions' });
		expect((await processor.validate(source)).success).toBe(false);
		expect(processor.readMetadata('Plain Markdown')).toEqual({});
		expect(() => processor.readMetadata('---\ntitle: [\n---')).toThrow(MarkdownValidationError);
	});
});
