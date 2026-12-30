import type { Root, RootContent } from 'mdast';
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx';

import { parseFileTree } from '#lib/shared/markdown/file-tree.js';

import { transformMarkdownMarkers } from './markers.js';

const marker = /^ {0,3}<!-- godeco:tree -->\s*$/;
const optionsMarker = /^ {0,3}<!-- godeco:tree-options(?:\s|$)/;
const openingFence = /^ {0,3}(`{3,}|~{3,})([^`]*)$/;

export function prepareFileTrees(source: string): string {
	let found = false;

	return transformMarkdownMarkers(source, (line, index, lines) => {
		if (marker.test(line)) {
			let next = index + 1;
			while (next < lines.length && !lines[next].trim()) next++;
			let options: string | undefined;
			if (optionsMarker.test(lines[next]?.replace(/\r$/, '') ?? '')) {
				const start = next;
				const comment: string[] = [];
				let closed = false;
				for (; next < lines.length; next++) {
					const part = lines[next].replace(/\r$/, '').replace(optionsMarker, '');
					const end = part.indexOf('-->');
					comment.push(end < 0 ? part : part.slice(0, end));
					lines[next] = '';
					if (end >= 0) {
						if (part.slice(end + 3).trim()) {
							throw new Error(
								`File tree options on line ${start + 1} must be a standalone comment`
							);
						}
						closed = true;
						next++;
						break;
					}
				}
				if (!closed) throw new Error(`Unclosed file tree options on line ${start + 1}`);
				options = comment.join('\n').trim();
				while (next < lines.length && !lines[next].trim()) next++;
			}
			const opening = openingFence.exec(lines[next]?.replace(/\r$/, '') ?? '');
			if (!opening || opening[2].trim() !== 'text') {
				throw new Error(
					`File tree marker on line ${index + 1} must precede a text code block`
				);
			}
			lines[index] = found
				? ''
				: '\nimport { FileTree as GodecoFileTree } from "@godeco/docs-file-tree";\n';
			lines[next] = lines[next].replace(
				/text\s*\r?$/,
				options === undefined
					? 'godeco-file-tree'
					: `godeco-file-tree-options\n${encodeURIComponent(options)}`
			);
			found = true;
			return true;
		}
		return false;
	});
}

export function remarkFileTree() {
	return (tree: Root) => {
		function visit(node: Root | RootContent): void {
			if (!('children' in node)) return;
			for (let index = 0; index < node.children.length; index++) {
				const child = node.children[index];
				if (
					child.type === 'code' &&
					(child.lang === 'godeco-file-tree' || child.lang === 'godeco-file-tree-options')
				) {
					const separator = child.value.indexOf('\n');
					const withOptions = child.lang === 'godeco-file-tree-options';
					if (withOptions && separator < 0)
						throw new Error('File tree with options must not be empty');
					const options = withOptions
						? decodeURIComponent(child.value.slice(0, separator))
						: '{}';
					const source = withOptions ? child.value.slice(separator + 1) : child.value;
					parseFileTree(source, options);
					const component: MdxJsxFlowElement = {
						type: 'mdxJsxFlowElement',
						name: 'GodecoFileTree',
						attributes: [
							{ type: 'mdxJsxAttribute', name: 'source', value: source },
							{ type: 'mdxJsxAttribute', name: 'options', value: options }
						],
						children: [],
						position: child.position
					};
					node.children[index] = component;
				} else {
					visit(child);
				}
			}
		}
		visit(tree);
	};
}
