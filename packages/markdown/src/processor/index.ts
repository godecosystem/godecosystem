import type { Root as HastRoot } from 'hast';
import type { Blockquote, ImageReference, Root, RootContent } from 'mdast';
import { defaultHandlers, toMarkdown } from 'mdast-util-to-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';
import type { Node } from 'unist';
import { visit } from 'unist-util-visit';

import { matchAlertMarker } from '../alerts.js';
import type { ComponentReference } from '../component-registry.js';
import { defaultMarkdownConfig } from '../config.js';
import { rehypeHeadingParagraphs } from '../plugins/rehype/heading-paragraphs.js';
import { rehypeNormalizeIds } from '../plugins/rehype/index.js';
import {
	checkTreeLimits,
	fail,
	isSafeUrl,
	parseHast,
	resolveLimits,
	sanitizeSchema
} from '../safety.js';
import {
	DOCUMENT_VERSION,
	type MarkdownDiagnostic,
	type MarkdownOptions,
	type MarkdownProcessor,
	MarkdownValidationError
} from '../types.js';
import { codeBlock } from './code-block.js';
import { parseCodeMeta } from './code-meta.js';
import {
	collectComponentImports,
	type ComponentImports,
	componentReference
} from './components.js';
import { readFileReader } from './file-reader.js';
import { extractFrontmatter } from './frontmatter.js';
import { highlightCodeBlocks } from './highlight-code.js';
import { isAllowedMdxElement, nativeMdxElement } from './native-mdx.js';

export { defaultRemarkPlugins } from '../config.js';

type MarkdownParseError = Error & {
	reason: string;
	ruleId?: string | null;
	line?: number;
	column?: number;
};

function isMarkdownParseError(error: unknown): error is MarkdownParseError {
	if (!(error instanceof Error) || !('reason' in error) || typeof error.reason !== 'string')
		return false;
	return (
		(!('ruleId' in error) || error.ruleId == null || typeof error.ruleId === 'string') &&
		(!('line' in error) || error.line === undefined || typeof error.line === 'number') &&
		(!('column' in error) || error.column === undefined || typeof error.column === 'number')
	);
}

export function createMarkdownProcessor(options: MarkdownOptions = {}): MarkdownProcessor {
	const limits = resolveLimits(options.limits);
	const format = { ...defaultMarkdownConfig.format, ...options.format };
	const remark = unified()
		.use(remarkParse)
		.use(remarkFrontmatter, ['yaml', 'toml'])
		.use(remarkMdx)
		.use(options.remarkPlugins ?? defaultMarkdownConfig.remarkPlugins)
		.use(remarkStringify, format)
		.freeze();
	const componentReferences = new WeakMap<Node, ComponentReference>();
	const fileReaderNodes = new WeakSet<Node>();
	function componentElement(...args: Parameters<typeof nativeMdxElement>) {
		const [state, node] = args;
		if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
			const reference = componentReferences.get(node);
			if (reference) {
				return {
					type: 'element' as const,
					tagName: node.type === 'mdxJsxFlowElement' ? 'div' : 'span',
					properties: { dataMarkdownComponent: JSON.stringify(reference) },
					children: state.all(node)
				};
			}
		}
		return nativeMdxElement(...args);
	}
	const bridge = unified()
		.use(remarkRehype, {
			...defaultMarkdownConfig.bridge,
			...options.bridge,
			allowDangerousHtml: false,
			passThrough: [],
			handlers: {
				...options.bridge?.handlers,
				code: (state, node) => codeBlock(state, node, fileReaderNodes.has(node)),
				mdxjsEsm: () => undefined,
				mdxJsxFlowElement: componentElement,
				mdxJsxTextElement: componentElement
			}
		})
		.use(rehypeHeadingParagraphs)
		.use(options.rehypePlugins ?? defaultMarkdownConfig.rehypePlugins)
		.freeze();
	const ids = unified().use(rehypeNormalizeIds).freeze();
	const sanitizer = unified().use(rehypeSanitize, sanitizeSchema).freeze();
	type ProcessingFile = Awaited<ReturnType<typeof remark.process>>;

	function stringify(tree: Root, file: ProcessingFile): string {
		return toMarkdown(tree, {
			...remark.data('settings'),
			...format,
			extensions: remark.data('toMarkdownExtensions') ?? [],
			handlers: {
				...format.handlers,
				blockquote(node: Blockquote, parent, state, info) {
					const handler = format.handlers?.blockquote ?? defaultHandlers.blockquote;
					const output = handler(node, parent, state, info);
					if (format.handlers?.blockquote || typeof file.value !== 'string')
						return output;
					const paragraph = node.children[0];
					const offset =
						paragraph?.type === 'paragraph'
							? paragraph.position?.start.offset
							: undefined;
					if (offset === undefined) return output;
					const marker = matchAlertMarker(file.value.slice(offset));
					if (!marker) return output;
					// Preserve source markers without converting escaped text into alerts.
					const end = output.search(/\r?\n/);
					return `> ${marker[0].replace(/\r?\n$/, '')}${end < 0 ? '' : output.slice(end)}`;
				}
			}
		});
	}

	function checkTree(tree: Root, sourceLength: number) {
		const diagnostics: MarkdownDiagnostic[] = [];
		const imports = collectComponentImports(tree, options.components);
		const definitions = new Map<string, string>();
		const imageReferences: ImageReference[] = [];
		let count = 0;
		let includedLength = sourceLength;
		const walk = (node: Root | RootContent, depth: number, parent?: Root | RootContent) => {
			if (++count > limits.maxNodes || depth > limits.maxDepth)
				fail('markdown-complexity', 'Markdown exceeds the configured node or depth limit');
			const report = (code: string, message: string) =>
				diagnostics.push({
					code,
					message,
					line: node.position?.start.line,
					column: node.position?.start.column
				});
			if (node.type === 'html')
				report('raw-html', 'Only attribute-free sub, sup, ins and u HTML tags are allowed');
			if (node.type === 'code') parseCodeMeta(node);
			const kind: string = node.type;
			if (kind === 'yaml' || kind === 'toml')
				report('frontmatter', 'Frontmatter is not allowed');
			if (node.type === 'link' || node.type === 'image' || node.type === 'definition') {
				if (!isSafeUrl(node.url, node.type === 'image'))
					report('unsafe-url', 'URL scheme is not allowed');
			}
			if (node.type === 'definition' && !definitions.has(node.identifier)) {
				definitions.set(node.identifier, node.url);
			}
			if (node.type === 'imageReference') imageReferences.push(node);
			if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
				if (node.name === 'FileReader') {
					const included = readFileReader(node, options.fileReader?.files);
					includedLength += included.value.length;
					if (includedLength > limits.maxSourceLength)
						fail(
							'file-reader-size',
							'Markdown and included files exceed the source length limit'
						);
				} else if (
					node.name && imports.has(node.name)
						? !componentReference(node, imports)
						: !isAllowedMdxElement(node)
				) {
					report('mdx-element', 'Invalid or unsupported element or component props');
				}
				if (
					node.name === 'Step' &&
					(parent?.type !== 'mdxJsxFlowElement' || parent.name !== 'Steps')
				)
					report('mdx-element', 'Step must be a direct child of Steps');
			} else if (
				node.type.startsWith('mdx') &&
				!(node.type === 'mdxjsEsm' && parent?.type === 'root')
			)
				report('mdx', 'MDX imports, components, and expressions are not allowed');
			if ('children' in node) {
				for (const child of node.children) walk(child, depth + 1, node);
			}
		};
		walk(tree, 0);
		for (const reference of imageReferences) {
			const url = definitions.get(reference.identifier);
			if (url && !isSafeUrl(url, true)) {
				diagnostics.push({
					code: 'unsafe-url',
					message: 'Image URL scheme is not allowed',
					line: reference.position?.start.line,
					column: reference.position?.start.column
				});
			}
		}
		if (diagnostics.length) throw new MarkdownValidationError(diagnostics);
		return imports;
	}

	function parse(source: string) {
		if (typeof source !== 'string') throw new TypeError('Markdown source must be a string');
		if (source.length > limits.maxSourceLength)
			fail('markdown-size', 'Markdown exceeds the configured source length limit');
		try {
			return remark.parse(source);
		} catch (error) {
			if (!isMarkdownParseError(error)) throw error;
			throw new MarkdownValidationError([
				{
					code: error.ruleId ?? 'markdown-syntax',
					message: error.reason,
					line: error.line,
					column: error.column
				}
			]);
		}
	}

	async function prepare(source: string) {
		const tree = parse(source);
		const { metadata, bodyMarkdown } = extractFrontmatter(tree, source, limits);
		checkTree(tree, source.length);
		const { transformed, file } = await new Promise<{
			transformed: Node;
			file: ProcessingFile;
		}>((resolve, reject) => {
			remark.run(tree, source, (error, transformed, file) => {
				if (error) {
					reject(error);
				} else if (!transformed || !file) {
					reject(new Error('Remark processing did not return a tree and file'));
				} else {
					resolve({ transformed, file });
				}
			});
		});
		if (!isMdastRoot(transformed))
			throw new TypeError('Remark plugins must return an MDAST root');
		const imports = checkTree(transformed, source.length);
		if (file.messages.length) {
			throw new MarkdownValidationError(
				file.messages.map((message) => ({
					code: message.ruleId ?? 'plugin-diagnostic',
					message: message.reason,
					line: message.line,
					column: message.column
				}))
			);
		}

		function isMdastRoot(node: Node): node is Root {
			return node.type === 'root' && 'children' in node && Array.isArray(node.children);
		}
		return { tree: transformed, file, metadata, bodyMarkdown, imports };
	}

	async function compile(
		tree: Root,
		file: ProcessingFile,
		imports: ComponentImports
	): Promise<HastRoot> {
		const cloned = structuredClone(tree);
		visit(cloned, (node, index, parent) => {
			if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
				if (node.name === 'FileReader') {
					if (index === undefined || !parent)
						throw new TypeError('FileReader has no parent');
					const included = readFileReader(node, options.fileReader?.files);
					fileReaderNodes.add(included);
					parent.children[index] = included;
					return;
				}
				const reference = componentReference(node, imports);
				if (reference) componentReferences.set(node, reference);
			}
		});
		const hast = await bridge.run(cloned, file);
		checkTreeLimits(hast, limits);
		const identified = await ids.run(hast, file);
		const checked = parseHast(identified, limits, options.components);
		if (options.syntaxHighlighting ?? defaultMarkdownConfig.syntaxHighlighting)
			await highlightCodeBlocks(checked);
		const sanitized = await sanitizer.run(parseHast(checked, limits, options.components), file);
		if (file.messages.length)
			throw new MarkdownValidationError(
				file.messages.map((message) => ({
					code: message.ruleId ?? 'plugin-diagnostic',
					message: message.reason,
					line: message.line,
					column: message.column
				}))
			);
		return parseHast(sanitized, limits, options.components);
	}

	function plainText(node: Root | RootContent, imports: ComponentImports): string {
		if (node.type === 'mdxJsxFlowElement' && node.name === 'FileReader')
			return readFileReader(node, options.fileReader?.files).value;
		if (node.type === 'mdxJsxFlowElement' && node.name === 'Step') {
			const attribute = node.attributes[0];
			const title =
				attribute?.type === 'mdxJsxAttribute' && typeof attribute.value === 'string'
					? attribute.value
					: '';
			return [title, ...node.children.map((child) => plainText(child, imports))]
				.filter(Boolean)
				.join('\n\n');
		}
		switch (node.type) {
			case 'text':
			case 'inlineCode':
			case 'code':
				return node.value;
			case 'image':
			case 'imageReference':
				return node.alt ?? '';
			case 'break':
				return '\n';
			case 'definition':
			case 'thematicBreak':
				return '';
			default: {
				if (!('children' in node)) return '';
				if (node.type === 'tableRow')
					return node.children.map((child) => plainText(child, imports)).join('\t');
				const separator = ['table', 'list', 'listItem'].includes(node.type)
					? '\n'
					: node.type === 'root' ||
						  node.type === 'blockquote' ||
						  node.type === 'footnoteDefinition' ||
						  (node.type === 'mdxJsxFlowElement' &&
								(node.name === 'CodeGroup' ||
									node.name === 'Steps' ||
									node.name?.startsWith('Example.') ||
									(node.name !== null && imports.has(node.name))))
						? '\n\n'
						: '';
				return node.children
					.map((child) => plainText(child, imports))
					.filter((text) => text !== '')
					.join(separator);
			}
		}
	}

	return {
		readMetadata(source) {
			return extractFrontmatter(parse(source), source, limits).metadata;
		},
		async validate(source) {
			try {
				await prepare(source);
				return { success: true, diagnostics: [] };
			} catch (error) {
				if (error instanceof MarkdownValidationError)
					return { success: false, diagnostics: error.diagnostics };
				throw error;
			}
		},
		async normalize(source) {
			const { tree, file } = await prepare(source);
			return stringify(tree, file);
		},
		async extractText(source) {
			const { tree, imports } = await prepare(source);
			return plainText(tree, imports).trim();
		},
		async toHast(source) {
			const { tree, file, imports } = await prepare(source);
			return compile(tree, file, imports);
		},
		async process(source) {
			const { tree, file, metadata, bodyMarkdown, imports } = await prepare(source);
			return {
				rawMarkdown: source,
				bodyMarkdown,
				metadata,
				cleanMarkdown: stringify(tree, file),
				pureText: plainText(tree, imports).trim(),
				hast: await compile(tree, file, imports),
				documentVersion: DOCUMENT_VERSION
			};
		}
	};
}
