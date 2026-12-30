import type { Root } from 'mdast';
import { isMap, isPair, isSeq, parseDocument } from 'yaml';

import {
	type MarkdownLimits,
	type MarkdownMetadata,
	type MarkdownMetadataValue,
	MarkdownValidationError
} from '../types.js';

function isMetadataValue(value: unknown): value is MarkdownMetadataValue {
	if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
	if (typeof value === 'number') return Number.isFinite(value);
	if (Array.isArray(value)) return value.every(isMetadataValue);
	return (
		typeof value === 'object' &&
		Object.getPrototypeOf(value) === Object.prototype &&
		Object.values(value).every(isMetadataValue)
	);
}

function isMetadata(value: unknown): value is MarkdownMetadata {
	return (
		value !== null &&
		typeof value === 'object' &&
		!Array.isArray(value) &&
		isMetadataValue(value)
	);
}

export function extractFrontmatter(tree: Root, source: string, limits: MarkdownLimits) {
	const first = tree.children[0];
	if (first?.type !== 'yaml') {
		return { metadata: {}, bodyMarkdown: source };
	}
	const report = (message: string): never => {
		throw new MarkdownValidationError([
			{
				code: 'frontmatter',
				message,
				line: first.position?.start.line,
				column: first.position?.start.column
			}
		]);
	};
	const document = parseDocument(first.value, { uniqueKeys: true, stringKeys: true });
	const diagnostic = document.errors[0] ?? document.warnings[0];
	if (diagnostic) report(`Invalid YAML frontmatter: ${diagnostic.message}`);
	const pending: { value: unknown; depth: number }[] = [{ value: document.contents, depth: 0 }];
	let count = 0;
	while (pending.length) {
		const entry = pending.pop()!;
		if (++count > limits.maxNodes || entry.depth > limits.maxDepth) {
			report('YAML frontmatter exceeds the configured node or depth limit');
		}
		const children =
			isMap(entry.value) || isSeq(entry.value)
				? entry.value.items
				: isPair(entry.value)
					? [entry.value.key, entry.value.value]
					: [];
		for (const value of children) pending.push({ value, depth: entry.depth + 1 });
	}
	let value: unknown;
	try {
		value = document.toJS({ maxAliasCount: 0 });
	} catch (error) {
		if (!(error instanceof ReferenceError)) throw error;
		report(`Invalid YAML frontmatter: ${error.message}`);
	}
	if (value === null) value = {};
	if (!isMetadata(value)) {
		return report('YAML frontmatter must be a JSON-compatible metadata object');
	}
	const end = first.position?.end.offset;
	if (end === undefined) throw new Error('Frontmatter is missing its source position');
	tree.children.shift();
	return {
		metadata: value,
		bodyMarkdown: source.slice(end).replace(/^\r?\n/, '')
	};
}
