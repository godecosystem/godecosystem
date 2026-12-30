import type { ElementContent, Root } from 'hast';
import { visit } from 'unist-util-visit';

/** MDX parses single-line heading tags as inline JSX inside paragraphs. */
export function rehypeHeadingParagraphs() {
	return (tree: Root) => {
		visit(tree, 'element', (node, index, parent) => {
			if (
				node.tagName !== 'p' ||
				index === undefined ||
				!parent ||
				!node.children.some(
					(child) => child.type === 'element' && /^h[1-6]$/.test(child.tagName)
				)
			)
				return;
			const replacements: ElementContent[] = [];
			let inline: ElementContent[] = [];
			const flush = () => {
				if (inline.some((child) => child.type !== 'text' || child.value.trim())) {
					replacements.push({
						...node,
						properties: { ...node.properties },
						children: inline
					});
				}
				inline = [];
			};
			for (const child of node.children) {
				if (child.type === 'element' && /^h[1-6]$/.test(child.tagName)) {
					flush();
					replacements.push(child);
				} else inline.push(child);
			}
			flush();
			parent.children.splice(index, 1, ...replacements);
			return index + replacements.length;
		});
	};
}
