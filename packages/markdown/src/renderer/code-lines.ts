import type { CodeBlockLineToken } from '@repo/ui/code-block';
import type { Element, ElementContent } from 'hast';

export function codeText(node: ElementContent): string {
	return node.type === 'text'
		? node.value
		: node.type === 'element'
			? node.children.map(codeText).join('')
			: '';
}

export function codeLines(code?: Element): CodeBlockLineToken[][] | undefined {
	if (!code) return;
	if (
		!code.children.every(
			(child) =>
				(child.type === 'text' && (child.value === '\n' || child.value === '\r\n')) ||
				(child.type === 'element' &&
					child.tagName === 'span' &&
					!!child.properties.className?.includes('line'))
		)
	)
		return;
	const lines = code.children.filter(
		(child): child is Element =>
			child.type === 'element' &&
			child.tagName === 'span' &&
			!!child.properties.className?.includes('line')
	);
	if (!lines.length) return;
	return lines.map((line) =>
		line.children.map((token) => {
			const properties = token.type === 'element' ? token.properties : {};
			const fontStyle =
				typeof properties.dataCodeFontStyle === 'number' ? properties.dataCodeFontStyle : 0;
			return {
				content: codeText(token),
				class: 'markdown-code-token',
				style: [
					`--code-light:${properties.dataCodeLight ?? 'inherit'}`,
					`--code-dark:${properties.dataCodeDark ?? 'inherit'}`,
					fontStyle & 1 ? 'font-style:italic' : '',
					fontStyle & 2 ? 'font-weight:bold' : '',
					fontStyle & 4 ? 'text-decoration:underline' : ''
				]
					.filter(Boolean)
					.join(';')
			};
		})
	);
}
