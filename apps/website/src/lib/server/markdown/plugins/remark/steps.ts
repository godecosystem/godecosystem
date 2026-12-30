import type { Root, RootContent } from 'mdast';
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx';

import { transformMarkdownMarkers } from './markers.js';

const marker = /^ {0,3}<!-- godeco:steps -->\s*$/;

export function prepareSteps(source: string): string {
	return transformMarkdownMarkers(source, (line, index, lines) => {
		if (!marker.test(line)) return false;
		lines[index] = '\n```godeco-steps-marker\n```\n';
		return true;
	});
}

export function remarkSteps() {
	return (tree: Root) => {
		function visit(node: Root | RootContent): void {
			if (!('children' in node)) return;
			for (let index = 0; index < node.children.length; index++) {
				const child = node.children[index];
				if (child.type !== 'code' || child.lang !== 'godeco-steps-marker') {
					visit(child);
					continue;
				}
				const list = node.children[index + 1];
				if (
					child.value ||
					child.meta ||
					list?.type !== 'list' ||
					!list.ordered ||
					!list.children.length
				) {
					throw new Error('Steps marker must precede a non-empty ordered list');
				}
				const steps: MdxJsxFlowElement[] = list.children.map((item) => {
					const first = item.children[0];
					const title =
						first?.type === 'paragraph' && first.children.length === 1
							? first.children[0]
							: undefined;
					if (
						title?.type !== 'strong' ||
						title.children.some(
							(part) => part.type !== 'text' && part.type !== 'inlineCode'
						)
					) {
						throw new Error(
							'Each step must begin with a bold title in its own paragraph'
						);
					}
					const text = title.children
						.map((part) => ('value' in part ? part.value : ''))
						.join('');
					if (!text.trim()) throw new Error('Step titles must not be empty');
					return {
						type: 'mdxJsxFlowElement',
						name: 'Step',
						attributes: [{ type: 'mdxJsxAttribute', name: 'title', value: text }],
						children: item.children.slice(1),
						position: item.position
					};
				});
				const component: MdxJsxFlowElement = {
					type: 'mdxJsxFlowElement',
					name: 'Steps',
					attributes:
						list.start == null
							? []
							: [
									{
										type: 'mdxJsxAttribute',
										name: 'start',
										value: String(list.start)
									}
								],
					children: steps,
					position: list.position
				};
				node.children.splice(index, 2, component);
				visit(component);
			}
		}
		visit(tree);
	};
}
