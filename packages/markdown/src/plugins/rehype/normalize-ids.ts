import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

function textContent(node: Element): string {
	return node.children
		.map((child) => {
			if (child.type === 'text') return child.value;
			if (child.type === 'element')
				return child.tagName === 'img'
					? String(child.properties.alt ?? '')
					: textContent(child);
			return '';
		})
		.join('');
}

/** Normalizes IDs after rehype-slug, including footnotes and plugin-generated IDs. */
export function rehypeNormalizeIds() {
	return (tree: Root) => {
		const usedIds = new Set<string>();
		const references = new Map<string, string>();
		visit(tree, 'element', (node) => {
			if (/^h[1-6]$/.test(node.tagName) && node.properties.dataIgnoreId === true) {
				delete node.properties.id;
				delete node.properties.dataIgnoreId;
				return;
			}
			const oldId = typeof node.properties.id === 'string' ? node.properties.id : undefined;
			if (oldId === undefined) return;
			const base = `md-${oldId.replace(/^md-/, '').replace(/[^\p{L}\p{M}\p{N}_-]/gu, '-') || 'section'}`;
			let id = base;
			let suffix = 1;
			while (usedIds.has(id)) id = `${base}-${suffix++}`;
			usedIds.add(id);
			node.properties.id = id;
			const aliases = [oldId, oldId.replace(/^md-/, ''), id, id.slice(3)];
			if (/^h[1-6]$/.test(node.tagName)) aliases.push(textContent(node));
			for (const alias of aliases) {
				if (!references.has(alias)) references.set(alias, id);
				if (!references.has(encodeURIComponent(alias)))
					references.set(encodeURIComponent(alias), id);
			}
		});
		visit(tree, 'element', (node) => {
			const href = node.properties.href;
			if (typeof href === 'string' && href.startsWith('#')) {
				const replacement = references.get(href.slice(1));
				if (replacement) node.properties.href = `#${replacement}`;
			}
			const describedBy = node.properties.ariaDescribedBy;
			if (Array.isArray(describedBy)) {
				node.properties.ariaDescribedBy = describedBy.map(
					(id) => references.get(String(id)) ?? id
				);
			}
		});
	};
}
