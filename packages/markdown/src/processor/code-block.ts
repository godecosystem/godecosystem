import { defaultHandlers, type Handler } from 'mdast-util-to-hast';

import { parseCodeMeta } from './code-meta.js';

export const codeBlock = (
	state: Parameters<Handler>[0],
	node: Parameters<Handler>[1],
	preserveSource = false
): ReturnType<Handler> => {
	if (node.type !== 'code') throw new TypeError('Expected a code node');
	const result = defaultHandlers.code(state, node);
	if (!result || Array.isArray(result) || result.type !== 'element') {
		throw new TypeError('Code handler did not return an element');
	}
	Object.assign(result.properties, parseCodeMeta(node));
	if (preserveSource) {
		const code = result.children[0];
		if (!code || code.type !== 'element' || code.tagName !== 'code')
			throw new TypeError('Code handler did not return a code element');
		code.children = [{ type: 'text', value: node.value }];
	}
	return result;
};
