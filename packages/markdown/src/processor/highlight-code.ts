import type { Element, Root } from 'hast';
import { type BundledLanguage, bundledLanguages, codeToTokensWithThemes } from 'shiki';
import { visit } from 'unist-util-visit';

function isBundledLanguage(language: string): language is BundledLanguage {
	return Object.hasOwn(bundledLanguages, language);
}

/** Unknown and unlabelled languages deliberately retain plain text. */
export async function highlightCode(code: string, language?: string): Promise<Element[] | null> {
	const lang = language?.toLowerCase();
	if (!lang || !isBundledLanguage(lang)) return null;
	const tokens = await codeToTokensWithThemes(code, {
		lang,
		themes: { light: 'github-light', dark: 'github-dark' }
	});
	return tokens.map((line) => ({
		type: 'element',
		tagName: 'span',
		properties: { className: ['line'] },
		children: line
			.filter((token) => token.content !== '')
			.map((token) => ({
				type: 'element',
				tagName: 'span',
				properties: {
					dataCodeLight: token.variants.light.color,
					dataCodeDark: token.variants.dark.color,
					dataCodeFontStyle: token.variants.light.fontStyle ?? 0
				},
				children: [{ type: 'text', value: token.content }]
			}))
	}));
}

export async function highlightCodeBlocks(tree: Root): Promise<void> {
	const blocks: Element[] = [];
	visit(tree, 'element', (node, _index, parent) => {
		if (
			node.tagName === 'code' &&
			parent?.type === 'element' &&
			parent.tagName === 'pre' &&
			node.children.every((child) => child.type === 'text')
		)
			blocks.push(node);
	});
	for (const block of blocks) {
		const language = block.properties.className
			?.toString()
			.split(/[,\s]+/)
			.find((name) => name.startsWith('language-'))
			?.slice(9);
		const source = block.children
			.map((child) => (child.type === 'text' ? child.value : ''))
			.join('');
		const lines = await highlightCode(source.replace(/\r?\n$/, ''), language);
		if (lines) {
			const separators = source.match(/\r?\n/g) ?? [];
			block.children = lines.flatMap((line, index) =>
				separators[index] !== undefined
					? [line, { type: 'text', value: separators[index] }]
					: [line]
			);
		}
	}
}
