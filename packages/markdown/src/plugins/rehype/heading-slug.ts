import GithubSlugger from 'github-slugger';
import type { Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';

/** Like rehype-slug, but excluded headings do not consume a slug. */
export function rehypeHeadingSlug(options: { prefix?: string } = {}) {
	return (tree: Root) => {
		const slugger = new GithubSlugger();
		visit(tree, 'element', (node) => {
			if (
				/^h[1-6]$/.test(node.tagName) &&
				node.properties.dataIgnoreId !== true &&
				!node.properties.id
			) {
				node.properties.id = (options.prefix ?? '') + slugger.slug(toString(node));
			}
		});
	};
}
