import type { Code } from 'mdast';

import { codeRangeConflict, parseCodeRanges } from '../code-ranges.js';
import { MarkdownValidationError } from '../types.js';

export function parseCodeMeta(node: Code) {
	const meta = node.meta ?? '';
	const properties: {
		dataCodeTitle?: string;
		dataCodeCaption?: string;
		dataCodeStartLine?: number;
		dataCodeHighlight?: string;
		dataCodeDiffAdd?: string;
		dataCodeDiffRemove?: string;
	} = {};
	const seen = new Set<string>();
	const report = (message: string): never => {
		throw new MarkdownValidationError([
			{
				code: 'code-meta',
				message,
				line: node.position?.start.line,
				column: node.position?.start.column
			}
		]);
	};
	let offset = 0;
	while (offset < meta.length) {
		if (/\s/.test(meta[offset])) {
			offset++;
			continue;
		}
		const match =
			/^(?:(title|caption)=("(?:[^"\\]|\\.)*"|'[^']*')|(showLineNumbers)(?:\{([1-9]\d*)\})?|(highlight|diffAdd|diffRemove)\{([^}]*)\})(?=\s|$)/.exec(
				meta.slice(offset)
			);
		if (!match)
			return report(
				'Invalid code fence options. Use title="...", caption="...", showLineNumbers, showLineNumbers{5}, highlight{1-3,5}, diffAdd{1-2,5} or diffRemove{3}'
			);
		const key = match[1] ?? match[3] ?? match[5];
		if (seen.has(key)) report(`Duplicate code fence option: ${key}`);
		seen.add(key);
		if (match[1]) {
			let value: string;
			try {
				value = match[2].startsWith("'") ? match[2].slice(1, -1) : JSON.parse(match[2]);
			} catch (error) {
				if (!(error instanceof SyntaxError)) throw error;
				return report(`Invalid quoted code fence ${key}: ${error.message}`);
			}
			if (key === 'title') properties.dataCodeTitle = value;
			else properties.dataCodeCaption = value;
		} else if (match[5]) {
			if (!parseCodeRanges(match[6]))
				report(`Code fence ${key} must use positive safe line numbers or ascending ranges`);
			const ranges = match[6].replace(/\s/g, '');
			if (key === 'highlight') properties.dataCodeHighlight = ranges;
			else if (key === 'diffAdd') properties.dataCodeDiffAdd = ranges;
			else properties.dataCodeDiffRemove = ranges;
		} else {
			const start = match[4] ? Number(match[4]) : 1;
			if (!Number.isSafeInteger(start))
				report('Code fence line number must be a positive safe integer');
			properties.dataCodeStartLine = start;
		}
		offset += match[0].length;
	}
	const conflict = codeRangeConflict({
		highlight: properties.dataCodeHighlight,
		diffAdd: properties.dataCodeDiffAdd,
		diffRemove: properties.dataCodeDiffRemove
	});
	if (conflict) report(conflict);
	return properties;
}
