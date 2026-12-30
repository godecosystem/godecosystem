import remarkGfm from 'remark-gfm';
import type { PluggableList } from 'unified';

import { rehypeAlerts } from './plugins/rehype/alerts.js';
import { rehypeHeadingSlug } from './plugins/rehype/heading-slug.js';
import type { MarkdownOptions } from './types.js';

export const defaultRemarkPlugins = Object.freeze([remarkGfm]);
export const defaultRehypePlugins: Readonly<PluggableList> = Object.freeze([
	[rehypeHeadingSlug],
	[rehypeAlerts]
]);

export const defaultMarkdownConfig = {
	syntaxHighlighting: true,
	remarkPlugins: [...defaultRemarkPlugins],
	rehypePlugins: [...defaultRehypePlugins],
	bridge: {
		footnoteBackContent: '\u21a9\uFE0E',
		footnoteLabelProperties: {}
	},
	format: {
		bullet: '-',
		fences: true,
		listItemIndent: 'one'
	}
} satisfies MarkdownOptions;
