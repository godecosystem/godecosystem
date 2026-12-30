import {
	createMarkdownProcessor,
	defaultRehypePlugins,
	defaultRemarkPlugins
} from '@repo/markdown';

import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

import { remarkFileTree } from './plugins/remark/file-tree.js';
import { prepareDocMarkdown } from './plugins/remark/index.js';
import { remarkSteps } from './plugins/remark/steps.js';

export const markdown = createMarkdownProcessor({
	components: markdownComponents,
	remarkPlugins: [...defaultRemarkPlugins, remarkFileTree, remarkSteps],
	rehypePlugins: [...defaultRehypePlugins]
});

export function renderDocMarkdown(source: string) {
	return markdown.toHast(prepareDocMarkdown(source));
}
