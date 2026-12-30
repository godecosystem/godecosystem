import type { Code } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx-jsx';

import { MarkdownValidationError } from '../types.js';
import { parseCodeMeta } from './code-meta.js';

export function readFileReader(
	node: MdxJsxFlowElement | MdxJsxTextElement,
	files: Readonly<Record<string, string>> | undefined
): Code {
	const reject = (message: string): never => {
		throw new MarkdownValidationError([
			{
				code: 'file-reader',
				message,
				line: node.position?.start.line,
				column: node.position?.start.column
			}
		]);
	};
	if (!files) return reject('FileReader is not enabled');
	if (node.type !== 'mdxJsxFlowElement' || node.children.length)
		return reject('FileReader must be an empty block element');

	const attributes = new Map<string, string | null>();
	for (const attribute of node.attributes) {
		if (
			attribute.type !== 'mdxJsxAttribute' ||
			![
				'file',
				'title',
				'caption',
				'showLineNumbers',
				'highlight',
				'diffAdd',
				'diffRemove'
			].includes(attribute.name) ||
			(attribute.value !== null && typeof attribute.value !== 'string') ||
			attributes.has(attribute.name)
		)
			return reject('Invalid FileReader attribute');
		attributes.set(attribute.name, attribute.value);
	}
	const file = attributes.get('file');
	if (
		typeof file !== 'string' ||
		!file ||
		file === '.' ||
		file.startsWith('/') ||
		/[\\:?#]/.test(file) ||
		Array.from(file).some((character) => character.charCodeAt(0) < 32) ||
		file.split('/').some((part, index) => !part || part === '..' || (part === '.' && index > 0))
	)
		return reject('FileReader requires a safe relative file path');
	if (!Object.hasOwn(files, file) || typeof files[file] !== 'string')
		return reject(`FileReader file is not in the allowed file map: ${file}`);
	const title = attributes.get('title');
	if (title !== undefined && (typeof title !== 'string' || !title.trim()))
		return reject('FileReader title must be a nonempty string');
	const lineNumbers = attributes.get('showLineNumbers');
	if (
		lineNumbers !== undefined &&
		lineNumbers !== null &&
		!['true', 'false'].includes(lineNumbers) &&
		!/^[1-9]\d*$/.test(lineNumbers)
	)
		return reject('FileReader showLineNumbers must be a boolean or positive line number');
	const extension = /\.([a-zA-Z0-9_+-]+)$/.exec(file)?.[1];
	const meta = [...attributes]
		.filter(([name]) => name !== 'file')
		.flatMap(([name, value]) => {
			if (name === 'title' || name === 'caption') {
				if (typeof value !== 'string') return reject(`FileReader ${name} must be a string`);
				return [`${name}=${JSON.stringify(value)}`];
			}
			if (name === 'showLineNumbers') {
				if (value === null || value === 'true') return ['showLineNumbers'];
				if (value === 'false') return [];
				return [`showLineNumbers{${value}}`];
			}
			if (typeof value !== 'string')
				return reject(`FileReader ${name} must contain line ranges`);
			return [`${name}{${value}}`];
		})
		.join(' ');
	const code: Code = {
		type: 'code',
		value: files[file],
		lang: extension?.toLowerCase(),
		meta,
		position: node.position
	};
	parseCodeMeta(code);
	return code;
}
